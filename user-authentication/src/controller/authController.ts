import { NextFunction, Request, Response } from "express";
import * as db from "../db/database";
import bcrypt from "bcrypt";
import * as z from "zod";
import { fromError, createErrorMap } from "zod-validation-error";

const User = z.object(
  {
    username: z.string().trim().min(3),
    email: z.email().trim(),
    password: z.string().trim().min(8),
  },
  "user data is required",
);

z.config({ customError: createErrorMap() });

export const getUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const user = req.user as { id: number };

    if (user.id !== Number(id))
      return res
        .status(403)
        .json({ success: false, message: "Not Authorized" });

    const result = await db.query(
      "SELECT id, username, email FROM users WHERE id = $1",
      [id],
    );

    if (!result.rowCount)
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const signUp = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = User.safeParse(req.body);

    if (parsed.error)
      return res.status(400).json({
        success: false,
        message: fromError(parsed.error).toString(),
      });

    const { email, password, username } = parsed.data;

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.query(
      `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email`,
      [username, email, passwordHash],
    );

    const user = result.rows[0];

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const logOut = (req: Request, res: Response) => {
  req.logOut((err) => {
    if (err) return res.status(500).json({ success: false, error: err });
    res.json({ success: true, message: "Logged out successfully" });
  });
};

export const logIn = (_req: Request, res: Response) => {
  res.json({ success: true, message: "Logged in" });
};
