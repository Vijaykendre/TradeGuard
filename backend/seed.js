require("dotenv").config();

const mongoose = require("mongoose");

const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { UserModel } = require("./model/UserModel");

const holdings = [
  { name: "BHARTIARTL", qty: 2, avg: 538.05, price: 541.15, net: "+0.58%", day: "+2.99%" },
  { name: "HDFCBANK", qty: 2, avg: 1383.4, price: 1522.35, net: "+10.04%", day: "+0.11%" },
  { name: "HINDUNILVR", qty: 1, avg: 2335.85, price: 2417.4, net: "+3.49%", day: "+0.21%" },
  { name: "INFY", qty: 1, avg: 1350.5, price: 1555.45, net: "+15.18%", day: "-1.60%", isLoss: true },
  { name: "ITC", qty: 5, avg: 202.0, price: 207.9, net: "+2.92%", day: "+0.80%" },
  { name: "KPITTECH", qty: 5, avg: 250.3, price: 266.45, net: "+6.45%", day: "+3.54%" },
  { name: "M&M", qty: 2, avg: 809.9, price: 779.8, net: "-3.72%", day: "-0.01%", isLoss: true },
  { name: "RELIANCE", qty: 1, avg: 2193.7, price: 2112.4, net: "-3.71%", day: "+1.44%" },
  { name: "SBIN", qty: 4, avg: 324.35, price: 430.2, net: "+32.63%", day: "-0.34%", isLoss: true },
  { name: "SGBMAY29", qty: 2, avg: 4727.0, price: 4719.0, net: "-0.17%", day: "+0.15%" },
  { name: "TATAPOWER", qty: 5, avg: 104.2, price: 124.15, net: "+19.15%", day: "-0.24%", isLoss: true },
  { name: "TCS", qty: 1, avg: 3041.7, price: 3194.8, net: "+5.03%", day: "-0.25%", isLoss: true },
  { name: "WIPRO", qty: 4, avg: 489.3, price: 577.75, net: "+18.08%", day: "+0.32%" },
];

const positions = [
  {
    product: "CNC",
    name: "EVEREADY",
    qty: 2,
    avg: 316.27,
    price: 312.35,
    net: "+0.58%",
    day: "-1.24%",
    isLoss: true,
  },
  {
    product: "CNC",
    name: "JUBLFOOD",
    qty: 1,
    avg: 3124.75,
    price: 3082.65,
    net: "+10.04%",
    day: "-1.35%",
    isLoss: true,
  },
];

const run = async () => {
  if (!process.env.MONGO_URL) {
    console.error("MONGO_URL is missing. Add it to backend/.env first.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URL);

  // Holdings are owned by a user now, so demo rows are only created for one
  // account (SEED_USER_EMAIL, or the first registered user). New accounts
  // start with an empty portfolio.
  const seedEmail = (process.env.SEED_USER_EMAIL || "").trim().toLowerCase();
  const user = seedEmail
    ? await UserModel.findOne({ email: seedEmail })
    : await UserModel.findOne({}).sort({ createdAt: 1 });

  if (!user) {
    console.log("No user found. Sign up first, then run npm run seed.");
  } else if ((await HoldingsModel.countDocuments({ userId: user._id })) === 0) {
    await HoldingsModel.insertMany(
      holdings.map((holding) => ({ ...holding, userId: user._id }))
    );
    console.log(`Seeded ${holdings.length} holdings for ${user.email}.`);
  } else {
    console.log(`Holdings already exist for ${user.email}, skipping.`);
  }

  if ((await PositionsModel.countDocuments()) === 0) {
    await PositionsModel.insertMany(positions);
    console.log(`Seeded ${positions.length} positions.`);
  } else {
    console.log("Positions already exist, skipping.");
  }

  await mongoose.disconnect();
  console.log("Done.");
};

run().catch(async (error) => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
