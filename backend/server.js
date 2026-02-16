import express from "express";
import dotenv from "dotenv";

// 1. Load env vars BEFORE importing files that use them
dotenv.config(); 

import connectToMongoDB from "./db/connection.js";
import authroutes from "./routes/authroutes.js";
import messageRoutes from "./routes/messageroutes.js"
import cookieParser from "cookie-parser";
import userroutes from "./routes/userRoutes.js";

const PORT = process.env.PORT || 5000;
const app = express();

// 2. Middleware to parse JSON bodies (Required for auth!)
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authroutes);
app.use("/api/messages",messageRoutes);
app.use("/api/users",userroutes);

app.get("/", (req, res) => {
  res.send("Hello");
});

app.listen(PORT, () => {
  connectToMongoDB();
  console.log(`Server started at port ${PORT}`);
});