import { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt";
import { RequestWithUser, User } from "../types/types";

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authorizationHeader = req.header("Authorization");

  if (!authorizationHeader) return res.status(401).send("Not Authenticated");

  const token = authorizationHeader.split(" ")[1];

  if (!token) return res.status(401).send("Not Authenticated");

  const decoded = verifyToken(token);

  if (!decoded) return res.status(401).send("Not Authenticated");

  (req as RequestWithUser).user = decoded.user;

  next();
}
