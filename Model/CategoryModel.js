const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    image: { type: String },
    webImage: { type: String },
    name: {
      type: "string",
    },
    visibility: {
      type: "string",
    },
    Note: {
      type: "string",
    },
    subcategories: {
      type: [String], // array of strings
      default: [],
    },
  },
  { timestamps: true }
);

const CategoryModel = mongoose.model("CategoryDB", CategorySchema);
module.exports = CategoryModel;
