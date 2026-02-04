import { NextFunction, Request, Response } from "express";
import logger from "../utils/logger";
import { AppError } from "../utils/error";

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  logger.error(err.message);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Something went wrong",
    data: null,
  });
};
