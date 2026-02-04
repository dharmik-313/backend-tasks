import { Router } from "express";
import {
  createBlog,
  getBlogs,
  getBlog,
  updateBlog,
  deleteBlog,
} from "../../controllers/v1/blog.controller";
import { authHandler } from "../../middlewares/authHandler";
import {
  createComment,
  getAllComments,
} from "../../controllers/v1/comment.controller";
import { createLike } from "../../controllers/v1/like.controller";
import { rbacHandler } from "../../middlewares/rbacHandler";

import {
  rateLimitHandler,
  rateLimitHandlerId,
} from "../../middlewares/rateLimitHandler";

const router = Router();

const ipBasedLimiter = rateLimitHandler(10, 60 * 1000);
const ipIdBasedLimiter = rateLimitHandlerId(2, 60 * 1000);

router.post(
  "/",
  authHandler,
  ipIdBasedLimiter,
  rbacHandler(["admin", "editor"]),
  createBlog,
);
router.get("/", ipBasedLimiter, getBlogs);
router.get("/:id", ipBasedLimiter, getBlog);
router.put(
  "/:id",
  authHandler,
  ipIdBasedLimiter,
  rbacHandler(["admin", "editor"]),
  updateBlog,
);
router.delete(
  "/:id",
  authHandler,
  ipIdBasedLimiter,
  rbacHandler(["admin"]),
  deleteBlog,
);

router.post(
  "/:blogId/comments",
  authHandler,
  ipIdBasedLimiter,
  rbacHandler(["admin", "editor", "user"]),
  createComment,
);
router.get("/:blogId/comments", ipBasedLimiter, getAllComments);

router.post(
  "/:blogId/likes",
  authHandler,
  ipIdBasedLimiter,
  rbacHandler(["admin", "editor", "user"]),
  createLike,
);

export default router;
