import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../utils/error";

const accessTypes = {
  read: ["GET"],
  write: ["PUT", "POST", "DELETE"],
};

export const authorize = (resource: "blogs" | "likes" | "comments") => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const user = req.user as User;

      if (
        !user.permissions[resource] ||
        !accessTypes[user.permissions[resource]].includes(req.method)
      )
        throw new UnauthorizedError();

      next();
    } catch (error) {
      next(error);
    }
  };
};
