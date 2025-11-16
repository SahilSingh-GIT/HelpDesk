import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import User from "../models/user.js";
import Ticket from "../models/Ticket.js";

// ============================
// CREATE TICKET
// ============================
const createTicket = async (req, res) => {
  const { title, description, priority } = req.body;

  if (!title || !description) {
    throw new ApiError(400, "Title and description are required");
  }

  const ticket = await Ticket.create({
    title,
    description,
    priority,
    createdBy: req.user._id, // ownership tracking
  });

  return res
    .status(201)
    .json(new ApiResponse(201, ticket, "Ticket generated successfully"));
};

// ============================
// GET ALL TICKETS
// ============================
const getAllTickets = async (req, res) => {
  const { status } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  // 🔒 USER → only their tickets
  if (req.user.role === "user") {
    filter.createdBy = req.user._id;
  }

  // 🔒 SUPPORT → only assigned tickets
  if (req.user.role === "support") {
    filter.assignedTo = req.user._id;
  }

  // ADMIN → sees all

  const tickets = await Ticket.find(filter);

  return res
    .status(200)
    .json(new ApiResponse(200, tickets, "Tickets fetched successfully"));
};

// ============================
// UPDATE TICKET
// ============================
const updateTicket = async (req, res) => {
  const { id } = req.params;
  // wo braces laga ke format destructuring krte hai
  // as params object dega hamein
  // to uski value chahiye bas id ki not the object

  const ticket = await Ticket.findById(id);

  if (!ticket) {
    throw new ApiError(404, "Ticket Not Found");
  }

  // 🔒 USER cannot update ticket
  if (req.user.role === "user") {
    throw new ApiError(403, "You are not allowed to update this ticket");
  }

  // 🔒 SUPPORT can update only assigned tickets
  if (
    req.user.role === "support" &&
    ticket.assignedTo?.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You can update only assigned tickets");
  }

  // 🔥 ROLE BASED allowed fields

  let allowedUpdates = [];

  if (req.user.role === "admin") {
    allowedUpdates = ["status", "priority", "assignedTo"];
  }

  if (req.user.role === "support") {
    allowedUpdates = ["status", "priority"];
  }

  // ✅ Allowed fields only (avoid mass update issue)
  Object.keys(req.body).forEach((key) => {
    if (allowedUpdates.includes(key)) {
      ticket[key] = req.body[key];
      // just like ticket.status = ....
      // but yaha attribute malum nahi hai
      // so ham [] method use krenge
      // ye dynamic method hai
      // dot . wala static hai
    }
  });

  await ticket.save();

  return res.status(200).json(new ApiResponse(200, ticket, "Updated"));
};

// ============================
// DELETE TICKET
// ============================
const deleteTicket = async (req, res) => {
  const { id } = req.params;

  const ticket = await Ticket.findById(id);

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  // 🔒 USER can delete only own ticket
  if (
    req.user.role === "user" &&
    ticket.createdBy.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You can delete only your own tickets");
  }

  // 🔒 SUPPORT cannot delete
  if (req.user.role === "support") {
    throw new ApiError(403, "Support cannot delete tickets");
  }

  // ADMIN can delete any

  await ticket.deleteOne();

  return res
    .status(200)
    .json(new ApiResponse(200, ticket, "Deleted successfully"));
};

// ============================
// ASSIGN TICKET
// ============================
const assignTicket = async (req, res) => {
  const { ticketId } = req.params;
  const { supportId } = req.body;

  // 🔒 Only ADMIN can assign
  if (req.user.role !== "admin") {
    throw new ApiError(403, "Only admin can assign tickets");
  }

  if (!supportId) {
    throw new ApiError(400, "Support ID is required");
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  const support = await User.findById(supportId);

  if (!support || support.role !== "support") {
    throw new ApiError(400, "Invalid support user");
  }

  ticket.assignedTo = support._id;
  await ticket.save();

  return res
    .status(200)
    .json(new ApiResponse(200, ticket, "Ticket assigned successfully"));
};

// ============================
// EXPORTS
// ============================
export { assignTicket };
export default createTicket;
export { getAllTickets, updateTicket, deleteTicket };
