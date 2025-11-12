import ApiResponse from "../utils/api-response.js";
import ApiError from "../utils/api-error.js";
import User from "../models/user.js";
import Ticket from "../models/Ticket.js";

const createTicket = async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    if (!title || !description) {
      throw new ApiError(400, "Title and description are required");
    }

    const ticket = await Ticket.create({
      title,
      description,
      priority,
    });

    return res
      .status(201)
      .json(new ApiResponse(201, ticket, "Ticket generated successfully"));
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json(error);
    }

    return res
      .status(500)
      .json(new ApiError(500, error.message || "Internal Server Error"));
  }
};

const getTicketById = async (req, res) => {
  const { id } = req.params;
  const ticket = await Ticket.findById(id).populate("assignedTo", "name email").populate("createdBy", "name email");

  if (!ticket) {
    throw new ApiError(404, "Ticket not found");
  }

  // Check permissions? 
  // User can see own. Support can see assigned? Admin see all.
  // For simplicity, let's allow read if authorized, filtering might be strict but let's see.
  // If user is "user" and ticket.createdBy != user.id -> 403
  if (req.user.role === "user" && ticket.createdBy._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only view your own tickets");
  }

  // If support, maybe they can see any ticket? Or only assigned?
  // Usually support can see any ticket to pick it up? 
  // But getAllTickets filters by assignedTo for support.
  // Let's stick to: Support can see any ticket (to take it? No, assign is admin only).
  // If support is assigned, they can see.
  // If strict: 
  if (req.user.role === "support" && ticket.assignedTo?._id.toString() !== req.user._id.toString()) {
    // Maybe allow viewing to see details before... wait admin assigns.
    // So support only sees assigned.
    throw new ApiError(403, "You can only view tickets assigned to you");
  }

  return res.status(200).json(new ApiResponse(200, ticket, "Ticket fetched successfully"));
};

const getAllTickets = async (req, res) => {
  const { status } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }


  if (req.user.role === "support") {
    filter.assignedTo = req.user._id;
  }


  const tickets = await Ticket.find(filter);

  return res.status(200).json(
    new ApiResponse(200, tickets, "Tickets fetched successfully")
  );
};
const updateTicket = async (req, res) => {
  const { id } = req.params; // wo braces laga ke format destructuring krte hai
  // as params object dega hamein
  // to uski value chahiye bas id ki not the object

  const ticket = await Ticket.findById(id);

  if (!ticket) {
    throw new ApiError(404, "Ticket Not Found");
  }

  // user cannot update ticket
  if (req.user.role === "user") {
    throw new ApiError(403, "You are not allowed to update this ticket");
  }

  // support can update only assigned tickets
  if (
    req.user.role === "support" &&
    ticket.assignedTo?.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You can update only assigned tickets");
  }

  // ✅ Allowed fields only (avoid mass update issue)
  const allowedUpdates = ["status", "priority", "assignedTo"];

  Object.keys(req.body).forEach((key) => {
    if (allowedUpdates.includes(key)) {
      ticket[key] = req.body[key]; //just like ticket.status = .... but  yaha atribute malum nahi hai 
      // so ham [] ye method use krenge ye dynamic method hai dot . wala static hai
    }
  });

  await ticket.save();

  res.status(200).json(new ApiResponse(200, ticket, "Updated"));
};


const deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const todel = await Ticket.findOneAndDelete(id);
    if (!todel) {
      return res.status(401).json(new ApiError(401, "Id not found"));
    }

    return res.status(200).json(new ApiResponse(200, todel, "Deleted"));
  }
  catch (err) {
    return res.status(401).json(new ApiError(401, "Error encountered"));
  }
};


const assignTicket = async (req, res) => {
  const { ticketId } = req.params;
  const { supportId } = req.body;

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

  return res.status(200).json(
    new ApiResponse(200, ticket, "Ticket assigned successfully")
  );
};



const getAllUsers = async (req, res) => {
  const { role } = req.query;
  const filter = {};
  if (role) {
    filter.role = role;
  }

  const users = await User.find(filter).select("-password"); // Exclude password

  return res.status(200).json(
    new ApiResponse(200, users, "Users fetched successfully")
  );
};

export { assignTicket, getAllUsers, getTicketById };

export default createTicket;
export { getAllTickets, updateTicket, deleteTicket };
