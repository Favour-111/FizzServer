const mongoose = require("mongoose");
const OrderSchema = new mongoose.Schema(
  {
    UserID: {
      type: "string",
    },
    name: {
      type: "string",
    },
    email: {
      type: "string",
    },
    referral: {
      type: "string",
    },
    phoneNumber: {
      type: "string",
    },
    Paid: {
      type: Boolean,
      default: false,
    },
    DeliveryFee: {
      type: Number,
    },
    OrderPrice: {
      type: Number,
    },
    street: { type: String, required: true },
    Region: { type: String, required: true },
    city: { type: String, required: true },
    SecondNumber: {
      type: "string",
    },
    paymentReference: {
      type: "string",
    },
    Note: {
      type: "string",
    },

    orderStatus: {
      type: "string",
      default: "ongoing",
    },
    Orders: {
      type: Array,
    },

    PaymentStatus: {
      type: "string",
      default: "Paid",
    },
    date: {
      type: Date,
      default: new Date(),
    },
  },
  { timestamps: true }
);

const OrderModel = mongoose.model("OrderDB", OrderSchema);
module.exports = OrderModel;
