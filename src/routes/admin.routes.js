import { Router } from "express";
import getStats from "../controllers/admin.controllers.js";
import { getAllUsers } from "../controllers/ticket.controllers.js";
import verifyJWT from "../middlewares/verifyJWT.js";
import { authorizeRoles } from "../middlewares/auth.middlewares.js";

const adminRouter = Router();

adminRouter.get("/getstats", verifyJWT, authorizeRoles("admin"), getStats);
adminRouter.get("/users", verifyJWT, authorizeRoles("admin"), getAllUsers);

export default adminRouter;