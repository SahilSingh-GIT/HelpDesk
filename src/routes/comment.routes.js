import { addComment, getComments } from "../controllers/comment.controllers.js";
import { Router } from "express";
import verifyJWT from "../middlewares/verifyJWT.js";
import { authorizeRoles } from "../middlewares/auth.middlewares.js";
import { getAllTickets } from "../controllers/ticket.controllers.js";


const commentRouter = Router();


commentRouter.post("/addcomment/:ticketId", verifyJWT, authorizeRoles("user", "support"), addComment);
commentRouter.get("/getcomments/:ticketId",verifyJWT, getComments);

export default commentRouter;