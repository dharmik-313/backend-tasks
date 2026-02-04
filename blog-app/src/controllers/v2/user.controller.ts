import { NextFunction, Request, Response } from "express";
import z from "zod";
import { createErrorMap, fromError } from "zod-validation-error";
import { NotFoundError, ValidationError } from "../../utils/error";
import * as db from "../../db/index";

z.config({
  customError: createErrorMap(),
});

const Permisson = z.enum(["read", "write", null]);

const Permissions = z.object({
  blogs: Permisson,
  comments: Permisson,
  likes: Permisson,
});

export const putPermissions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const parsed = Permissions.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());

    const { blogs, comments, likes } = parsed.data;

    const result = await db.query(
      "UPDATE user_permissions SET blogs=$1, comments=$2, likes=$3 WHERE user_id=$4 RETURNING *",
      [blogs, comments, likes, id],
    );

    if (!result.rowCount)
      throw new NotFoundError("User with given id does not exists");

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
