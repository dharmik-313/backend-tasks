import { Router } from "express";
import {
  createPost,
  deletePost,
  getPosts,
} from "../controllers/postsController";

const router = Router();

router.post("/", createPost);
router.get("/", getPosts);
router.delete("/:id", deletePost);

export default router;
