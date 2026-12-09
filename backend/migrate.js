require("dotenv").config();

const mongoose = require("mongoose");

const { UserModel } = require("./model/UserModel");
const { HoldingsModel } = require("./model/HoldingsModel");
const { OrdersModel } = require("./model/OrdersModel");

const STARTING_BALANCE = 100000;

// One-off migration for databases created before holdings/orders had an owner.
const run = async () => {
  if (!process.env.MONGO_URL) {
    console.error("MONGO_URL is missing. Add it to backend/.env first.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URL);

  const balanceResult = await UserModel.updateMany(
    { balance: { $exists: false } },
    { $set: { balance: STARTING_BALANCE } }
  );
  console.log(`Users given a starting balance: ${balanceResult.modifiedCount}`);

  const users = await UserModel.find({}).select("_id email");
  const orphanFilter = { $or: [{ userId: { $exists: false } }, { userId: null }] };
  const orphanHoldings = await HoldingsModel.countDocuments(orphanFilter);
  const orphanOrders = await OrdersModel.countDocuments(orphanFilter);

  if ((orphanHoldings > 0 || orphanOrders > 0) && users.length === 1) {
    // With a single registered account, the legacy demo rows clearly belong
    // to that account. With multiple users we cannot guess, so leave them.
    const owner = users[0];
    const holdings = await HoldingsModel.updateMany(orphanFilter, {
      $set: { userId: owner._id },
    });
    const orders = await OrdersModel.updateMany(orphanFilter, {
      $set: { userId: owner._id },
    });
    console.log(
      `Assigned legacy data to ${owner.email}: ${holdings.modifiedCount} holdings, ${orders.modifiedCount} orders.`
    );
  } else if (orphanHoldings > 0 || orphanOrders > 0) {
    console.log(
      `Left ${orphanHoldings} holdings and ${orphanOrders} orders unassigned (${users.length} users found).`
    );
  } else {
    console.log("No legacy rows needed migration.");
  }

  await mongoose.disconnect();
  console.log("Migration done.");
};

run().catch(async (error) => {
  console.error("Migration failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
