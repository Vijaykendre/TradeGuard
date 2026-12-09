const mongoose = require("mongoose");

const { HoldingsModel } = require("../model/HoldingsModel");
const { OrdersModel } = require("../model/OrdersModel");
const { UserModel } = require("../model/UserModel");
const { getStock } = require("../data/stocks");

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const round2 = (value) => Math.round(value * 100) / 100;

const percentString = (current, average) => {
  if (!average) return "+0.00%";
  const change = ((current - average) / average) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`;
};

const options = (session) => (session ? { session } : {});

const findHolding = (userId, symbol, session) => {
  const query = HoldingsModel.findOne({ userId, name: symbol });
  if (session) query.session(session);
  return query;
};

// Atlas replica sets support multi-document transactions. A local standalone
// mongod does not, so fall back to sequential writes there (all guards are
// still enforced atomically via conditional updates).
const withOptionalTransaction = async (work) => {
  const session = await mongoose.startSession();

  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    const unsupported =
      error.code === 20 ||
      /Transaction numbers are only allowed|replica set|mongos/i.test(
        error.message || ""
      );

    if (unsupported) {
      return work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

const existingResult = async (userId, requestId) => {
  const [order, user] = await Promise.all([
    OrdersModel.findOne({ userId, requestId }),
    UserModel.findById(userId).select("balance"),
  ]);

  return {
    order,
    balance: round2(user ? user.balance : 0),
    holding: null,
    duplicate: true,
  };
};

async function executeTrade({ user, symbol, qty, side, requestId, attempt = 0 }) {
  const stock = getStock(symbol);
  if (!stock) {
    throw new HttpError(400, `"${symbol}" is not a tradable instrument.`);
  }

  const quantity = Number(qty);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new HttpError(400, "Quantity must be a positive whole number.");
  }
  if (quantity > 100000) {
    throw new HttpError(400, "Quantity is too large for one simulated order.");
  }

  const mode = String(side || "").toUpperCase();
  if (mode !== "BUY" && mode !== "SELL") {
    throw new HttpError(400, "Order side must be BUY or SELL.");
  }

  const price = round2(stock.price);
  const total = round2(price * quantity);
  const cleanRequestId = requestId
    ? String(requestId).trim().slice(0, 100)
    : undefined;

  if (cleanRequestId) {
    const alreadyProcessed = await OrdersModel.findOne({
      userId: user._id,
      requestId: cleanRequestId,
    });
    if (alreadyProcessed) {
      return existingResult(user._id, cleanRequestId);
    }
  }

  try {
    return await withOptionalTransaction(async (session) => {
      let balance;
      let holding = null;

      if (mode === "BUY") {
        // Conditional update: the balance can never go negative, even if two
        // buy requests arrive at the same time.
        const updatedUser = await UserModel.findOneAndUpdate(
          { _id: user._id, balance: { $gte: total } },
          { $inc: { balance: -total } },
          { new: true, ...options(session) }
        );

        if (!updatedUser) {
          const current = await UserModel.findById(user._id).select("balance");
          throw new HttpError(
            400,
            `Insufficient balance. This order needs ₹${total.toFixed(
              2
            )} but you have ₹${Number(current ? current.balance : 0).toFixed(
              2
            )}.`
          );
        }
        balance = round2(updatedUser.balance);

        holding = await findHolding(user._id, stock.symbol, session);

        if (holding) {
          const newQty = holding.qty + quantity;
          const newAvg = round2(
            (holding.avg * holding.qty + price * quantity) / newQty
          );
          holding.qty = newQty;
          holding.avg = newAvg;
          holding.price = price;
          holding.net = percentString(price, newAvg);
          holding.day = stock.day;
          holding.isLoss = stock.day.startsWith("-");
          await holding.save(options(session));
        } else {
          const created = await HoldingsModel.create(
            [
              {
                userId: user._id,
                name: stock.symbol,
                qty: quantity,
                avg: price,
                price,
                net: "+0.00%",
                day: stock.day,
                isLoss: stock.day.startsWith("-"),
              },
            ],
            options(session)
          );
          holding = created[0];
        }
      } else {
        holding = await findHolding(user._id, stock.symbol, session);

        if (!holding || holding.qty < quantity) {
          throw new HttpError(
            400,
            `You only own ${holding ? holding.qty : 0} share(s) of ${
              stock.symbol
            }, so you cannot sell ${quantity}.`
          );
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
          user._id,
          { $inc: { balance: total } },
          { new: true, ...options(session) }
        );

        if (!updatedUser) {
          throw new HttpError(404, "User account not found.");
        }
        balance = round2(updatedUser.balance);

        holding.qty -= quantity;
        holding.price = price;
        holding.net = percentString(price, holding.avg);
        holding.day = stock.day;
        holding.isLoss = stock.day.startsWith("-");

        if (holding.qty === 0) {
          await holding.deleteOne(options(session));
          holding = null;
        } else {
          await holding.save(options(session));
        }
      }

      const [order] = await OrdersModel.create(
        [
          {
            userId: user._id,
            name: stock.symbol,
            qty: quantity,
            price,
            mode,
            total,
            requestId: cleanRequestId,
          },
        ],
        options(session)
      );

      return { order, balance, holding, duplicate: false };
    });
  } catch (error) {
    // Unique indexes guard two different races:
    // 1. requestId -> the same request was already booked (retry).
    // 2. {userId, name} -> another request created this holding first. The
    //    whole transaction rolled back, so retrying once will update the row.
    if (error.code === 11000) {
      if (cleanRequestId) {
        const existingOrder = await OrdersModel.findOne({
          userId: user._id,
          requestId: cleanRequestId,
        });
        if (existingOrder) {
          return existingResult(user._id, cleanRequestId);
        }
      }

      if (attempt < 1) {
        return executeTrade({
          user,
          symbol,
          qty,
          side,
          requestId,
          attempt: attempt + 1,
        });
      }

      throw new HttpError(
        409,
        "This trade conflicted with another request. Please try again."
      );
    }
    throw error;
  }
}

module.exports = { executeTrade, HttpError, round2 };
