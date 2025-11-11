import mongoose, { Schema } from "mongoose";

const commentSchema = new Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true, //mongooes khud se he createdAt and updatedAt bana dega aur data daal dega
  },
);

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
