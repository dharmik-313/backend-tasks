import { NextFunction, Request, Response } from "express";
import * as db from "../../db/index";
import { NotFoundError } from "../../utils/error";

export const createLike = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { blogId } = req.params;
    const user = req.user as { id: string };

    const result = await db.query(
      "INSERT INTO likes (blog_id, user_id) VALUES ($1, $2) RETURNING *",
      [blogId, user.id]
    );

    if (!result.rowCount) throw new NotFoundError();

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};
