const { Schema } = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const UserSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: { type: String, required: true, trim: true },
    // Simulated cash available for trading. New users start with ₹1,00,000.
    balance: { type: Number, default: 100000, min: 0 },
  },
  { timestamps: true }
);

// Adds `salt`/`hash` fields plus the hashing helpers used by passport-local.
// The email is the login identifier, so no separate `username` field is needed.
UserSchema.plugin(passportLocalMongoose, { usernameField: "email" });

module.exports = { UserSchema };
