import { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import * as db from "../db/index";
import { z as zod } from "zod";
import { createErrorMap, fromError } from "zod-validation-error";

const User = zod.object(
  {
    username: zod.string("username is required").trim().min(3).max(25),
    email: zod.email("invalid email").trim(),
    password: zod.string("password is required").trim().min(8).max(30),
  },
  "user data is required",
);

zod.config({ customError: createErrorMap() });

export const createUser = async (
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

    const { username, email, password } = parsed.data;

    const pass_hash = await bcrypt.hash(password, 10);

    const result = await db.query(
      "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *",
      [username, email, pass_hash],
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { offset = 0, sort = "" } = req.query;
    const limit = Math.max(Number(req.query.limit ?? 10), 1);
    const orderBy = [];

    if (sort && typeof sort === "string") {
      const sortParams = sort.split(",");

      for (const param of sortParams) {
        const [field, direction] = param.split(":");

        if (
          ["username", "id"].includes(field) &&
          ["asc", "desc"].includes(direction)
        )
          orderBy.push(`${field} ${direction}`);
      }
    }

    const orderByQuery = orderBy.length ? `ORDER BY ${orderBy.join(", ")}` : "";

    const result = await db.query(
      `SELECT * FROM users ${orderByQuery} LIMIT $1 OFFSET $2`,
      [limit, offset],
    );

    res.json({
      success: true,
      data: result.rows,
    });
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

    const result = await db.query("SELECT * FROM users WHERE id = $1", [id]);

    if (!result.rowCount)
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: null,
      });

    res.json({
      success: true,
      message: null,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      "DELETE FROM users WHERE id = $1 RETURNING *",
      [id],
    );

    if (!result.rowCount)
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: null,
      });

    res.json({
      success: true,
      message: "User deletion success",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const parsed = User.safeParse(req.body);

    if (parsed.error)
      return res.status(400).json({
        success: false,
        message: fromError(parsed.error).toString(),
      });

    const { username, email, password } = parsed.data;

    const pass_hash = await bcrypt.hash(password, 10);

    const result = await db.query(
      "UPDATE users SET username=$1, email=$2, password=$3 WHERE id=$4 RETURNING *",
      [username, email, pass_hash, id],
    );

    if (!result.rowCount)
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: null,
      });

    res.json({
      success: true,
      message: "User updation success",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
