import { Router } from "express";
import blogRoutes from "./blog.routes";
import userRoutes from "./user.routes";

const router = Router();

router.use("/blogs", blogRoutes);
router.use("/users", userRoutes);

export default router;
