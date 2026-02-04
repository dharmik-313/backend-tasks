import { Router } from "express";
import { authHandler } from "../../middlewares/authHandler";
import { rbacHandler } from "../../middlewares/rbacHandler";
import { putPermissions } from "../../controllers/v2/user.controller";

const router = Router();

router.put(
  "/:id/permissions",
  authHandler,
  rbacHandler(["admin"]),
  putPermissions,
);

export default router;
