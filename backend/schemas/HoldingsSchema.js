const { Schema } = require("mongoose");

const HoldingsSchema = new Schema(
  {
    // Owner of the position. Every holding row belongs to exactly one user.
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    avg: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    net: String,
    day: String,
    isLoss: Boolean,
  },
  { timestamps: true }
);

// A user can only have one holding row per stock; buys update that row.
HoldingsSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = { HoldingsSchema };
