import { Router } from "express";
import {
  createBlog,
  deleteBlog,
  getBlog,
  getBlogs,
  updateBlog,
} from "../../controllers/v2/blog.controller";
import { authHandler } from "../../middlewares/authHandler";
import { rbacHandler } from "../../middlewares/rbacHandler";
import multer from "multer";
import { authorize } from "../../middlewares/authorizationHandler";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1024 * 1024 * 4,
  },
  fileFilter: (_req, file, cb) => {
    const allowedFileTypes = ["image/jpeg", "image/png"];

    if (allowedFileTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Image file type not supported"));
    }
  },
});

const resource = "blogs";

router.post(
  "/",
  authHandler,
  authorize(resource),
  upload.array("photo", 2),
  createBlog,
);
router.get("/", getBlogs);
router.get("/:id", getBlog);
router.put("/:id", authHandler, authorize(resource), updateBlog);
router.delete("/:id", authHandler, authorize(resource), deleteBlog);

export default router;
