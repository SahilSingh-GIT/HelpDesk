import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";

import Comment from "../models/comment.js";
import User from "../models/user.js";
import Ticket from "../models/Ticket.js";

const addComment = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { message } = req.body;
    const userId = req.user._id;

    if (!ticketId || !message) {
      throw new ApiError(400, "All fields are required");
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      throw new ApiError(404, "Ticket not found");
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    const newComment = await Comment.create({
      ticket: ticketId, //agar direct likhna hai to schema se naam match karna hoga
      user: userId,
      message,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, newComment, "Comment Added Successfully"));
  } catch (error) {
    return res
      .status(error.statusCode || 500)
      .json(
        new ApiResponse(
          error.statusCode || 500,
          null,
          error.message || "Something went wrong",
        ),
      );
  }
};

const getComments = async (req, res) => {
  try {
    const { ticketId } = req.params;

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      throw new ApiError(404, "Ticket not found");
    }

    const allComments = await Comment.find({ ticket: ticketId })
      .populate("user", "name email role")
      .sort({ createdAt: 1 }); // 1 means ascending -1 means descedning

    return res
      .status(200)
      .json(new ApiResponse(200, allComments, "Comments Fetched Successfully"));
  } catch (error) {
    return res
      .status(error.statusCode || 500)
      .json(
        new ApiError(error.statusCode||500, "Error Occured")
      );
  }
};

export { addComment, getComments };
