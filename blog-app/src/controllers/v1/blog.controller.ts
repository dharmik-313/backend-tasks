import { NextFunction, Request, Response } from "express";
import z from "zod";
import { fromError, createErrorMap } from "zod-validation-error";

import * as db from "../../db/index";
import logger from "../../utils/logger";
import { NotFoundError, ValidationError } from "../../utils/error";

const Blog = z.object({
  title: z.string().trim().min(10).max(100),
  content: z.string().trim().max(1500),
});

z.config({ customError: createErrorMap() });

export const createBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = Blog.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());

    const { title, content } = parsed.data;

    const user = req.user as { id: string };

    const result = await db.query(
      "INSERT INTO blogs (title, content, user_id) VALUES ($1, $2, $3) RETURNING *",
      [title, content, user.id],
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const getBlogs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { limit = 10, offset = 0 } = req.query;

  try {
    const result = await db.query("SELECT * FROM blogs LIMIT $1 OFFSET $2", [
      limit,
      offset,
    ]);

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const getBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT
      blogs.id, blogs.title, blogs.content, blogs.user_id,
      comments.id AS comment_id, comments.content AS comment_content, comments.user_id AS comment_user,
      COUNT(likes.id) AS like_count
      FROM blogs
	    LEFT JOIN comments ON blogs.id = comments.blog_id
      LEFT JOIN likes ON blogs.id = likes.blog_id
      WHERE blogs.id = $1
	    GROUP BY blogs.id, comments.id`,
      [id],
    );

    if (!result.rowCount) throw new NotFoundError("Blog not found");

    const blog = {
      id: result.rows[0].id,
      title: result.rows[0].title,
      content: result.rows[0].content,
      userId: result.rows[0].user_id,
      like_count: result.rows[0].like_count,
      comments: result.rows
        .map((row) => ({
          id: row.comment_id,
          userId: row.comment_user,
          content: row.comment_content,
        }))
        .filter((row) => row.id),
    };

    res.json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const updateBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const parsed = Blog.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());
    const { title, content } = parsed.data;
    const user = req.user as { id: string };

    const result = await db.query(
      "UPDATE blogs SET title=$1, content=$2 WHERE id=$3 AND user_id=$4 RETURNING *",
      [title, content, id, user.id],
    );

    if (!result.rowCount) throw new NotFoundError("Blog not found");

    logger.info(`Blog with ${id} has been successfully updated`);

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};

export const deleteBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const user = req.user as { id: string };

    const result = await db.query(
      "DELETE FROM blogs WHERE id=$1 AND user_id=$2 RETURNING *",
      [id, user.id],
    );

    if (!result.rowCount) throw new NotFoundError("Blog not found");

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    next(error);
  }
};
