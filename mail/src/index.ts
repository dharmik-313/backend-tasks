import express, { NextFunction, Request, Response } from "express";
import zod from "zod";
import bcrypt from "bcrypt";

import * as db from "./db/pg";

const app = express();

app.use(express.json());

const User = zod.object({
  email: zod.email().trim(),
  password: zod.string().trim().min(8),
});

app.post("/register", async (req, res, next) => {
  try {
    const { email, password } = User.parse(req.body);

    const password_hash = await bcrypt.hash(password, 10);

    const result = await db.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING *",
      [email, password_hash]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

app.post("");

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("SERVER ERROR: ", err);
  res
    .status(500)
    .json({ success: false, message: err.message || "Something Went wrong" });
});

app.listen("3000", () => {
  console.log("listening on port 3000");
});
