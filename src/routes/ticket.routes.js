import { Router } from "express";
import createTicket, {
  updateTicket,
  deleteTicket,
  getAllTickets,
  assignTicket,
  getTicketById
} from "../controllers/ticket.controllers.js";
import verifyJWT from "../middlewares/verifyJWT.js";
import { authorizeRoles } from "../middlewares/auth.middlewares.js";

const ticketRouter = Router();

ticketRouter.post("/", verifyJWT, authorizeRoles("user"), createTicket);
ticketRouter.get("/", verifyJWT, getAllTickets);
ticketRouter.get("/:id", verifyJWT, getTicketById);
ticketRouter.put("/:id", verifyJWT, updateTicket);
ticketRouter.delete("/:id", verifyJWT, authorizeRoles("admin"), deleteTicket);
ticketRouter.put(
  "/assign/:ticketId",
  verifyJWT,
  authorizeRoles("admin"),
  assignTicket,
);

export default ticketRouter;
