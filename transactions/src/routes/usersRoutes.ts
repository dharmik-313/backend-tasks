import { Router } from "express";
import { register, getUser } from "../controllers/usersController";

const router = Router();

router.post("/register", register);
router.get("/users/:id", getUser);

export default router;
