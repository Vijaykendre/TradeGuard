const { Schema } = require("mongoose");

// Every buy/sell is stored here as a transaction record.
const OrdersSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    mode: { type: String, required: true, enum: ["BUY", "SELL"] },
    total: { type: Number, required: true, min: 0 },
    // Client-generated id so a repeated click/retry cannot book the same trade
    // twice. Sparse keeps old orders (created before this field) valid.
    requestId: { type: String, trim: true, unique: true, sparse: true },
  },
  { timestamps: true }
);

module.exports = { OrdersSchema };
