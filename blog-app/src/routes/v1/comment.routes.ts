import { Router } from "express";
import {
  createComment,
  getAllComments,
} from "../../controllers/v1/comment.controller";
import { authHandler } from "../../middlewares/authHandler";

const router = Router();

router.post("/", authHandler, createComment);
router.get("/", getAllComments);

export default router;
