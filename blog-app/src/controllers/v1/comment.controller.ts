import { NextFunction, Request, Response } from "express";
import * as db from "../../db/index";
import z from "zod";
import { fromError, createErrorMap } from "zod-validation-error";

import { ValidationError } from "../../utils/error";

const Comment = z.object({
  content: z.string().trim().max(250),
});

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { blogId } = req.params;
    const parsed = Comment.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());
    const { content } = parsed.data;

    const user = req.user as { id: string };

    const result = await db.query(
      "INSERT INTO comments (blog_id, user_id, content) VALUES ($1, $2, $3) RETURNING *",
      [blogId, user.id, content],
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const getAllComments = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { blogId } = req.params;
  const { limit = 10, offset = 0 } = req.query;

  try {
    const result = await db.query(
      "SELECT * FROM comments WHERE blog_id = $1 LIMIT $2 OFFSET $3",
      [blogId, limit, offset],
    );

    res.json({ success: true, data: result.rows });
  } catch (error) {
    next(error);
  }
};
