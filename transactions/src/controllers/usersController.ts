import { NextFunction, Request, Response } from "express";
import * as db from "../database/pg";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: "Invalid data" });

    const result = await db.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING *",
      [email, password],
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const result = await db.query("SELECT * FROM users WHERE id=$1", [id]);

    if (!result.rowCount)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};
