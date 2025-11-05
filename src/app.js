import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import ticketRouter from "./routes/ticket.routes.js";
import authRouter from "./routes/auth.routes.js";
import commentRouter from "./routes/comment.routes.js";
const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// app.use(
//   cors({
//     origin: "http://localhost:5500", // Frontend will likely run on 5500 or similar
//     credentials: true,
//   }),
// );

// Test route
app.get("/", (req, res) => {
  res.send("hello page");
});
import adminRouter from "./routes/admin.routes.js";
// Routes
app.use("/api/tickets", ticketRouter);
app.use("/api/auth", authRouter);
app.use("/api/comment", commentRouter);
app.use("/api/admin", adminRouter);

export default app;
