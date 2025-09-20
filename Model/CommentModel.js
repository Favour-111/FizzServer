const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema(
  {
    product_id: { type: String, required: true },
    name: { type: String, required: true },
    content: { type: String, required: true },
    likes: { type: Number, default: 0 },
    unlikes: { type: Number, default: 0 },
    likedBy: [{ type: String }], // store userId or email
    unlikedBy: [{ type: String }], // store userId or email
  },
  { timestamps: true }
);
const CommentModel = mongoose.model("Comment", CommentSchema);
module.exports = CommentModel;
