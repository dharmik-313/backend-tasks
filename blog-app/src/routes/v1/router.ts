import { Router } from "express";
import blogRoutes from "./blog.routes";
import authRoutes from "../auth";

const router = Router();

// BLOGS
router.use("/blogs", blogRoutes);
// COMMENTS
// app.use("/blogs/:blogId/comments", commentRoutes);

export default router;
