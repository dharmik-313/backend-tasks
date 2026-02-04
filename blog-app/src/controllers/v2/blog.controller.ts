import { NextFunction, Request, Response } from "express";
import z from "zod";
import { fromError, createErrorMap } from "zod-validation-error";

import * as db from "../../db/index";
import { NotFoundError, ValidationError } from "../../utils/error";
import {
  composeKey,
  getCache,
  inValidateCache,
  isPopular,
  setCache,
} from "../../utils/caching";
import logger from "../../utils/logger";
import minioClient from "../../lib/minio";
import config from "../../config/config";

z.config({ customError: createErrorMap() });

const Blog = z.object({
  title: z.string().trim().min(10).max(100),
  content: z.string().trim().max(1500),
});

const bucket = config.minio.buckets.blog_photos;

export const createBlog = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const filenames: string[] = [];
  try {
    const parsed = Blog.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());

    if (!req.files.length) throw new ValidationError("Photo is required.");

    const { title, content } = parsed.data;

    const user = req.user as { id: string };

    const exists = await minioClient.bucketExists(bucket);

    if (!exists) {
      await minioClient.makeBucket(bucket);
    }

    await db.query("BEGIN");

    const result = await db.query(
      "INSERT INTO blogs (title, content, user_id) VALUES ($1, $2, $3) RETURNING *",
      [title, content, user.id],
    );

    for await (const file of req.files as unknown as Express.Multer.File[]) {
      const filename = `${Date.now()}-${file.originalname}`;

      await minioClient.putObject(bucket, filename, file.buffer, file.size);

      const publicUrl = `http://localhost:${config.minio.port}/${bucket}/${filename}`;

      await db.query(
        `INSERT INTO blog_photos (blog_id, bucket, object_name, url) VALUES ($1, $2, $3, $4)`,
        [result.rows[0].id, bucket, filename, publicUrl],
      );
      filenames.push(filename);
    }

    await db.query("COMMIT");
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    await db.query("ROLLBACK");
    await minioClient.removeObjects(bucket, filenames);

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
    const key = composeKey("blog", Number(limit), Number(offset));

    const cachedData = await getCache(key);

    if (cachedData) {
      logger.debug(`Cache hit for ${key}`);
      return res.json({ success: true, cachedData });
    }

    const result = await db.query("SELECT * FROM blogs LIMIT $1 OFFSET $2", [
      limit,
      offset,
    ]);

    logger.debug(`Cache miss for ${key}`);
    await setCache(key, result.rows);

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
    const key = `blog:${id}`;

    const cachedData = await getCache(key);

    if (cachedData) {
      logger.debug(`Cache hit for ${key}`);
      return res.json({ success: true, cachedData });
    }

    logger.debug(`Cache miss for ${key}`);

    const result = await db.query(
      `SELECT
      blogs.id, blogs.title, blogs.content, blogs.user_id,
      comments.id AS comment_id, comments.content AS comment_content, comments.user_id AS comment_user,
      COUNT(likes.id) AS like_count,
      blog_photos.url as photo
      FROM blogs
      LEFT JOIN comments ON blogs.id = comments.blog_id
      LEFT JOIN likes ON blogs.id = likes.blog_id
      LEFT JOIN blog_photos ON blogs.id = blog_photos.blog_id
      WHERE blogs.id = $1
      GROUP BY blogs.id, comments.id, blog_photos.url`,
      [id],
    );

    if (!result.rowCount) throw new NotFoundError("Blog not found");

    const blog = {
      id: result.rows[0].id,
      title: result.rows[0].title,
      content: result.rows[0].content,
      userId: result.rows[0].user_id,
      photoUrl: result.rows[0].photoUrl,
      like_count: result.rows[0].like_count,
      comments: result.rows
        .map((row) => ({
          id: row.comment_id,
          userId: row.comment_user,
          content: row.comment_content,
        }))
        .filter((row) => row.id),
      photos: result.rows.map((row) => row.photo),
    };

    await setCache(key, blog, {
      trackPopularity: 1,
    });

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
    const key = `blog:${id}`;

    const popular = await isPopular(key);

    const updateResult = await db.query(
      "UPDATE blogs SET title=$1, content=$2 WHERE id=$3 AND user_id=$4 RETURNING *",
      [title, content, id, user.id],
    );

    if (!updateResult.rowCount) throw new NotFoundError("Blog not found");

    if (!popular) {
      await inValidateCache(key);
      return res.json({ success: true, data: updateResult.rows[0] });
    }

    const result = await db.query(
      `SELECT
      blogs.id, blogs.title, blogs.content, blogs.user_id, blogs.photo_url
      comments.id AS comment_id, comments.content AS comment_content, comments.user_id AS comment_user,
      COUNT(likes.id) AS like_count,
      blog_photos.url as photo
      FROM blogs
      LEFT JOIN comments ON blogs.id = comments.blog_id
      LEFT JOIN likes ON blogs.id = likes.blog_id
      LEFT JOIN blog_photos ON blogs.id = blog_photos.blog_id,
      WHERE blogs.id = $1
      GROUP BY blogs.id, comments.id`,
      [id],
    );

    const blog = {
      id: result.rows[0].id,
      title: result.rows[0].title,
      content: result.rows[0].content,
      userId: result.rows[0].user_id,
      photoUrl: result.rows[0].photo_url,
      like_count: result.rows[0].like_count,
      comments: result.rows
        .map((row) => ({
          id: row.comment_id,
          userId: row.comment_user,
          content: row.comment_content,
        }))
        .filter((row) => row.id),
      photos: result.rows.map((row) => row.photo),
    };

    await setCache(key, blog);

    res.json({ success: true, data: updateResult.rows[0] });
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

    await inValidateCache(`blog:${id}`, `popularity:blog:${id}`);

    await db.query("BEGIN");

    const photos = await db.query(
      "DELETE FROM blog_photos WHERE blog_id=$1 RETURNING object_name",
      [id],
    );

    const result = await db.query(
      "DELETE FROM blogs WHERE id=$1 AND user_id=$2 RETURNING *",
      [id, user.id],
    );

    if (!result.rowCount) throw new NotFoundError("Blog not found");

    const objectNames = photos.rows.map((row) => row.object_name);

    await minioClient.removeObjects(bucket, objectNames);

    await db.query("COMMIT");
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    await db.query("ROLLBACK");
    next(error);
  }
};
