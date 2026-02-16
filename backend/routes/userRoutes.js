import express from "express";
import protectRoute from "../middleware/protectroute.js";
import { getUsersForSlideBar } from "../controllers/usercontroller.js";

const router = express.Router();

router.get("/",protectRoute, getUsersForSlideBar)
export default router;