const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  FirstName: { type: String, required: true },
  LastName: { type: String, required: true },
  PhoneNumber: { type: String, required: true },
  SparePhoneNumber: { type: String, required: true },
  Note: { type: String },
  street: { type: String, required: true },
  Fee: { type: Number, required: true },
  city: { type: String, required: true },
  Region: { type: String, required: true },
  isDefault: { type: Boolean, default: false }, // Default Address Indicator
});

const AddressModel = mongoose.model("Address", addressSchema);
module.exports = AddressModel;
