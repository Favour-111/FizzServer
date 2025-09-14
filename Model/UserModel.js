const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  FullName: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },

  address: {
    street: { type: String },
    state: { type: String },
    city: { type: String },
    postalCode: { type: String },
    country: { type: String, default: "Nigeria" },
  },
  CartData: {
    type: Object,
    default: {},
  },
  Wishlist: {
    type: Object,
    default: {},
  },
  Notification: {
    type: Object,
    default: {},
  },
  orders: [{ type: mongoose.Schema.Types.ObjectId, ref: "UserOrder" }],
  date: {
    type: Date,
    default: Date.now,
  },
  isConfirmed: {
    type: Boolean,
    default: false,
  },
});

// Model
const UserModel = mongoose.model("User", userSchema);
module.exports = UserModel;
