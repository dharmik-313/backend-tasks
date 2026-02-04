import { NextFunction, Request, Response } from "express";
import * as db from "../database/pg";

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { title, content, user_id } = req.body;

    if (!title || !content || !user_id)
      return res.status(400).json({ success: false, message: "Invalid data" });

    await db.query("BEGIN TRANSACTION");

    const result = await db.query(
      "INSERT INTO posts (title, content, user_id) VALUES ($1, $2, $3) RETURNING *",
      [title, content, user_id],
    );

    await db.query("UPDATE users SET post_count = post_count+1 WHERE id=$1", [
      user_id,
    ]);

    await db.query("COMMIT TRANSACTION");

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    await db.query("ROLLBACK TRANSACTION");
    next(error);
  }
};

export const deletePost = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const { user_id } = req.body;

    if (!user_id)
      return res
        .status(401)
        .json({ success: false, message: "Not Authenticated" });

    // await db.query("BEGIN TRANSACTION");

    // const deleteResult = await db.query(
    //   "DELETE FROM posts WHERE id=$1 RETURNING *",
    //   [id]
    // );

    // if (!deleteResult.rowCount) throw new Error(`Failed to delete post ${id}`);

    // const updateResult = await db.query(
    //   "UPDATE users SET post_count=post_count-1 WHERE id=$1 RETURNING *",
    //   [user_id]
    // );

    // if (!updateResult.rowCount)
    //   throw new Error(`Failed to update user data for post ${id}`);

    // await db.query("COMMIT TRANSACTION");

    const result = await db.query("SELECT * FROM delete_post($1)", [id]);
    if (!result.rowCount) throw new Error(`Failed to delete post ${id}`);

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const getPosts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await db.query("SELECT * FROM posts");
    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
};
