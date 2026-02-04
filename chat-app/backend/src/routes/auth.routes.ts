import { Router } from "express";
import z from "zod";
import bcrypt from "bcrypt";
import jwt, { JwtPayload } from "jsonwebtoken";
import { fromError, createErrorMap } from "zod-validation-error";
import { AuthenticationError, ValidationError } from "../utils/error";
import * as db from "../db/index";

const router = Router();

z.config({
  customError: createErrorMap(),
});

const registerBody = z.object({
  username: z.string().trim(),
  password: z.string().trim(),
  email: z.email().trim(),
});

const loginBody = z.object({
  email: z.email(),
  password: z.string(),
});

router.post("/register", async (req, res, next) => {
  try {
    const parse = registerBody.safeParse(req.body);

    if (parse.error)
      throw new ValidationError(fromError(parse.error).toString());

    const { email, username, password } = parse.data;

    const password_hash = await bcrypt.hash(password, 11);

    const existing = await db.query("SELECT id FROM users WHERE email = $1", [
      email,
    ]);

    if (existing.rowCount)
      throw new ValidationError("User with email already exists");

    const result = await db.query(
      "INSERT INTO users (email, username, password_hash) VALUES ($1, $2, $3)",
      [email, username, password_hash],
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0],
      messsage: "Account created successfully",
    });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parse = loginBody.safeParse(req.body);

    if (parse.error)
      throw new ValidationError(fromError(parse.error).toString());

    const { email, password } = parse.data;

    const result = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    if (!result.rowCount)
      throw new ValidationError("Invaild username or password");

    const user = result.rows[0];

    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) throw new ValidationError("Invaild username or password");

    const token = jwt.sign(
      {
        sub: user.id,
        user: { email: user.email, username: user.username },
      },
      "secret",
      { algorithm: "HS256" },
    );

    res.cookie("jwt", token, {
      secure: true,
      httpOnly: true,
      sameSite: "none",
    });

    res.json({
      success: true,
      data: { user: { email, username: user.username }, token },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", async (req, res, next) => {
  try {
    const { jwt: token } = req.cookies;

    if (!token) throw new AuthenticationError("Invalid token");

    const decode = jwt.verify(token, "secret", {
      algorithms: ["HS256"],
    }) as JwtPayload;

    if (!decode.user) throw new AuthenticationError();

    res.json({
      success: true,
      data: { user: decode.user },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
