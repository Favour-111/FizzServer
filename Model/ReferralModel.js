const mongoose = require("mongoose");

const ReferralSchema = new mongoose.Schema({
  FullName: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  ReferralCode: {
    type: String,
    required: true,
    unique: true,
  },

  Percentage: {
    type: String,
    required: true,
  },
  Profit: {
    type: String,
    required: true,
  },
  Show: {
    type: String,
    required: true,
  },
  Total: {
    type: String,
  },
});

// Model
const ReferralModel = mongoose.model("Referral", ReferralSchema);
module.exports = ReferralModel;
