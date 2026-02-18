import express from "express";
import dotenv from "dotenv";
import { app, server } from "./socket.js"; // Import server from socket.js
import connectToMongoDB from "./db/connection.js";
import authroutes from "./routes/authroutes.js";
import messageRoutes from "./routes/messageroutes.js";
import cookieParser from "cookie-parser";
import userroutes from "./routes/userRoutes.js";
import cors from 'cors';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authroutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userroutes);

app.get("/", (req, res) => {
  res.send("Hello");
});

// Use server.listen instead of app.listen
server.listen(PORT, () => {
  connectToMongoDB();
  console.log(`Server started at port ${PORT}`);
});