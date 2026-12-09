require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const passport = require("passport");
const session = require("express-session");
const { Strategy: LocalStrategy } = require("passport-local");

const { HoldingsModel } = require("./model/HoldingsModel");

const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");
const { UserModel } = require("./model/UserModel");
const { executeTrade } = require("./services/trading");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const app = express();

// The landing page (3000) and the dashboard (3001) both talk to this API with
// cookies, so the allowed origins must be listed explicitly and credentials
// must be enabled.
const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:3001"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(bodyParser.json());

app.set("trust proxy", 1);
app.use(
  session({
    secret: process.env.SESSION_SECRET || "zerodha-clone-dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

// Email + password authentication backed by passport-local-mongoose.
passport.use(
  new LocalStrategy({ usernameField: "email" }, (email, password, done) => {
    UserModel.findOne({ email: String(email || "").trim().toLowerCase() })
      .then((user) => {
        if (!user) {
          return done(null, false, { message: "Invalid email or password." });
        }

        return user.authenticate(password, (err, authenticatedUser, error) => {
          if (err) return done(err);
          if (!authenticatedUser) {
            return done(null, false, {
              message:
                error && error.message
                  ? error.message
                  : "Invalid email or password.",
            });
          }
          return done(null, authenticatedUser);
        });
      })
      .catch(done);
  })
);
passport.serializeUser(UserModel.serializeUser());
passport.deserializeUser(UserModel.deserializeUser());

app.use(passport.initialize());
app.use(passport.session());

// Never send the password hash/salt to the browser.
const publicUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  mobile: user.mobile,
  balance: Number(
    (typeof user.balance === "number" ? user.balance : 0).toFixed(2)
  ),
  createdAt: user.createdAt,
});

const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Please log in to continue." });
  }
  next();
};

// app.get("/addHoldings", async (req, res) => {
//   let tempHoldings = [
//     {
//       name: "BHARTIARTL",
//       qty: 2,
//       avg: 538.05,
//       price: 541.15,
//       net: "+0.58%",
//       day: "+2.99%",
//     },
//     {
//       name: "HDFCBANK",
//       qty: 2,
//       avg: 1383.4,
//       price: 1522.35,
//       net: "+10.04%",
//       day: "+0.11%",
//     },
//     {
//       name: "HINDUNILVR",
//       qty: 1,
//       avg: 2335.85,
//       price: 2417.4,
//       net: "+3.49%",
//       day: "+0.21%",
//     },
//     {
//       name: "INFY",
//       qty: 1,
//       avg: 1350.5,
//       price: 1555.45,
//       net: "+15.18%",
//       day: "-1.60%",
//       isLoss: true,
//     },
//     {
//       name: "ITC",
//       qty: 5,
//       avg: 202.0,
//       price: 207.9,
//       net: "+2.92%",
//       day: "+0.80%",
//     },
//     {
//       name: "KPITTECH",
//       qty: 5,
//       avg: 250.3,
//       price: 266.45,
//       net: "+6.45%",
//       day: "+3.54%",
//     },
//     {
//       name: "M&M",
//       qty: 2,
//       avg: 809.9,
//       price: 779.8,
//       net: "-3.72%",
//       day: "-0.01%",
//       isLoss: true,
//     },
//     {
//       name: "RELIANCE",
//       qty: 1,
//       avg: 2193.7,
//       price: 2112.4,
//       net: "-3.71%",
//       day: "+1.44%",
//     },
//     {
//       name: "SBIN",
//       qty: 4,
//       avg: 324.35,
//       price: 430.2,
//       net: "+32.63%",
//       day: "-0.34%",
//       isLoss: true,
//     },
//     {
//       name: "SGBMAY29",
//       qty: 2,
//       avg: 4727.0,
//       price: 4719.0,
//       net: "-0.17%",
//       day: "+0.15%",
//     },
//     {
//       name: "TATAPOWER",
//       qty: 5,
//       avg: 104.2,
//       price: 124.15,
//       net: "+19.15%",
//       day: "-0.24%",
//       isLoss: true,
//     },
//     {
//       name: "TCS",
//       qty: 1,
//       avg: 3041.7,
//       price: 3194.8,
//       net: "+5.03%",
//       day: "-0.25%",
//       isLoss: true,
//     },
//     {
//       name: "WIPRO",
//       qty: 4,
//       avg: 489.3,
//       price: 577.75,
//       net: "+18.08%",
//       day: "+0.32%",
//     },
//   ];

//   tempHoldings.forEach((item) => {
//     let newHolding = new HoldingsModel({
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.day,
//       day: item.day,
//     });

//     newHolding.save();
//   });
//   res.send("Done!");
// });

// app.get("/addPositions", async (req, res) => {
//   let tempPositions = [
//     {
//       product: "CNC",
//       name: "EVEREADY",
//       qty: 2,
//       avg: 316.27,
//       price: 312.35,
//       net: "+0.58%",
//       day: "-1.24%",
//       isLoss: true,
//     },
//     {
//       product: "CNC",
//       name: "JUBLFOOD",
//       qty: 1,
//       avg: 3124.75,
//       price: 3082.65,
//       net: "+10.04%",
//       day: "-1.35%",
//       isLoss: true,
//     },
//   ];

//   tempPositions.forEach((item) => {
//     let newPosition = new PositionsModel({
//       product: item.product,
//       name: item.name,
//       qty: item.qty,
//       avg: item.avg,
//       price: item.price,
//       net: item.net,
//       day: item.day,
//       isLoss: item.isLoss,
//     });

//     newPosition.save();
//   });
//   res.send("Done!");
// });

// Wrap async route handlers so rejected promises reach the error handler
// instead of becoming unhandled rejections that crash the process.
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

app.get("/", (req, res) => {
  res.send("Zerodha backend is running.");
});

app.post(
  "/signup",
  asyncHandler(async (req, res, next) => {
    const { fullName, email, mobile, password } = req.body;
    const cleanName = String(fullName || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanMobile = String(mobile || "").trim();

    if (!cleanName || !cleanEmail || !cleanMobile || !password) {
      return res.status(400).json({
        error: "fullName, email, mobile and password are required.",
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }

    if (!/^\d{10}$/.test(cleanMobile)) {
      return res
        .status(400)
        .json({ error: "Mobile number must be exactly 10 digits." });
    }

    if (String(password).length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters." });
    }

    if (await UserModel.exists({ email: cleanEmail })) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists." });
    }

    const user = new UserModel({
      fullName: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
    });

    try {
      await new Promise((resolve, reject) => {
        UserModel.register(user, password, (err, registered) =>
          err ? reject(err) : resolve(registered)
        );
      });
    } catch (error) {
      // Unique-index fallback if two signups race each other.
      if (error.code === 11000 || error.name === "UserExistsError") {
        return res
          .status(409)
          .json({ error: "An account with this email already exists." });
      }
      throw error;
    }

    req.login(user, (error) => {
      if (error) return next(error);
      res
        .status(201)
        .json({ message: "Account created!", user: publicUser(user) });
    });
  })
);

app.post("/login", (req, res, next) => {
  passport.authenticate("local", (error, user, info) => {
    if (error) return next(error);
    if (!user) {
      return res.status(401).json({
        error: (info && info.message) || "Invalid email or password.",
      });
    }

    req.login(user, (loginError) => {
      if (loginError) return next(loginError);
      res.json({ message: "Logged in!", user: publicUser(user) });
    });
  })(req, res, next);
});

app.get("/me", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Not logged in." });
  }
  res.json({ user: publicUser(req.user) });
});

app.post("/logout", (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out." });
    });
  });
});

app.get(
  "/allHoldings",
  requireAuth,
  asyncHandler(async (req, res) => {
    // Only ever return the signed-in user's rows.
    const allHoldings = await HoldingsModel.find({ userId: req.user._id }).sort({
      name: 1,
    });
    res.json(allHoldings);
  })
);

app.get(
  "/allPositions",
  requireAuth,
  asyncHandler(async (req, res) => {
    const allPositions = await PositionsModel.find({});
    res.json(allPositions);
  })
);

app.get(
  "/orders",
  requireAuth,
  asyncHandler(async (req, res) => {
    const orders = await OrdersModel.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(orders);
  })
);

const handleTrade = (side) =>
  asyncHandler(async (req, res) => {
    const { name, qty, requestId } = req.body;
    const result = await executeTrade({
      user: req.user,
      symbol: name,
      qty,
      side,
      requestId,
    });

    res.status(result.duplicate ? 200 : 201).json({
      message: result.duplicate
        ? "This order was already processed."
        : `${side === "BUY" ? "Bought" : "Sold"} ${Number(
            result.order.qty
          )} ${result.order.name} at ₹${result.order.price}.`,
      duplicate: result.duplicate,
      order: result.order,
      balance: result.balance,
      holding: result.holding,
    });
  });

app.post("/trade/buy", requireAuth, handleTrade("BUY"));
app.post("/trade/sell", requireAuth, handleTrade("SELL"));

// Kept for backwards compatibility with the old dashboard; it now runs the
// same validated trading logic instead of only inserting a log row.
app.post(
  "/newOrder",
  requireAuth,
  asyncHandler(async (req, res) => {
    const side = String(req.body.mode || "").toUpperCase();
    if (side !== "BUY" && side !== "SELL") {
      return res.status(400).json({ error: "mode must be BUY or SELL." });
    }

    const result = await executeTrade({
      user: req.user,
      symbol: req.body.name,
      qty: req.body.qty,
      side,
      requestId: req.body.requestId,
    });

    res.status(result.duplicate ? 200 : 201).json({
      message: "Order saved!",
      duplicate: result.duplicate,
      order: result.order,
      balance: result.balance,
      holding: result.holding,
    });
  })
);

// Central error handler (must be registered after all routes).
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) {
    console.error("Request failed:", err.message);
  }
  res.status(status).json({
    error: status >= 500 ? "Something went wrong on the server." : err.message,
  });
});

const startServer = async () => {
  if (!uri) {
    console.error("MONGO_URL is missing. Add it to backend/.env before starting.");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("DB connected!");

    app.listen(PORT, () => {
      console.log(`App started on port ${PORT}!`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }
};

startServer();
