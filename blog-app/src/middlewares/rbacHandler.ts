import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../utils/error";

export const rbacHandler = (roles: ("admin" | "editor" | "user")[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user as { id: string; role: "admin" | "editor" | "user" };

    if (!roles.includes(user.role))
      throw new UnauthorizedError(
        "Unauthorized to access the requested resource",
      );

    next();
  };
};
