const mongoose = require("mongoose");

const LocationSchema = new mongoose.Schema({
  country: { type: String, required: true },
  price: { type: Number, required: true },
  state: {
    type: Map,
    of: Number, // state name as key, price as value
    default: {},
  },
});

module.exports = mongoose.model("Location", LocationSchema);
