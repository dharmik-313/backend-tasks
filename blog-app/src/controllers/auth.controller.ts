import { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import z from "zod";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { fromError, createErrorMap } from "zod-validation-error";

import config from "../config/config";
import * as db from "../db/index";
import { sendMail } from "../utils/mail";
import { ServerError, ValidationError } from "../utils/error";
import { getChannel } from "../rabbitmq/connection";

z.config({
  customError: createErrorMap(),
});

const UserRegister = z.object({
  username: z.string().trim().min(3),
  email: z.email().trim(),
  password: z.string().trim().min(8),
  role: z.enum(["admin", "editor", "user"]),
});

const UserLogin = z.object({
  email: z.email().trim(),
  password: z.string().trim(),
});

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = UserRegister.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());

    const { username, email, password, role } = parsed.data;

    const password_hash = await bcrypt.hash(password, 10);

    const result = await db.query(
      "INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role",
      [username, email, password_hash, role],
    );
    const user = result.rows[0];

    const token = jwt.sign(
      { sub: user.id, user: { role: user.role } },
      config.jwt_secret,
      {
        expiresIn: config.token_expire,
      },
    );

    // SEND WELCOME EMAIL
    const queue = "jobs";
    const channel = await getChannel();
    await channel.assertQueue(queue, { durable: true });

    const job = {
      type: "welcome-mail",
      payload: {
        to: user.email,
      },
      attempt: 1,
    };

    channel.sendToQueue(queue, Buffer.from(JSON.stringify(job)), {
      persistent: true,
    });

    res.status(201).json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = UserLogin.safeParse(req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());
    const { email, password } = parsed.data;

    const result = await db.query(
      'SELECT users.*, up.blogs as "permission.blogs", up.comments as "permission.comments", up.likes as "permission.likes" FROM users JOIN user_permissions up ON users.id = up.user_id WHERE email = $1',
      [email],
    );

    if (!result.rowCount)
      throw new ValidationError("Invalid email or password");

    const user = result.rows[0];

    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) throw new ValidationError("Invalid email or password");

    const permissions = {};

    for (const key in user) {
      const subKey = key.split(".")[1];
      permissions[subKey] = user[key];
    }

    delete permissions["undefined"];

    const token = jwt.sign(
      { sub: user.id, user: { role: user.role, permissions } },
      config.jwt_secret,
      {
        expiresIn: config.token_expire,
      },
    );

    // SEND NEW LOGIN EMAIL
    const channel = await getChannel();
    const queue = "jobs";

    await channel.assertQueue(queue, { durable: true });

    const job = {
      type: "new-login",
      payload: {
        to: user.email,
        ip: req.ip,
      },
      attempt: 1,
    };

    channel.sendToQueue(queue, Buffer.from(JSON.stringify(job)));

    res.json({ success: true, data: { user, token } });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = z.safeParse(z.object({ email: z.email().trim() }), req.body);

    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());

    const { email } = parsed.data;

    const result = await db.query("SELECT * FROM users WHERE email=$1", [
      email,
    ]);

    if (!result.rowCount)
      return res.json({
        success: true,
        message: "Email has been sent if the email is registerd.",
      });

    const raw_token = crypto.randomBytes(32).toString("hex");
    const token_hash = crypto
      .createHash("sha256")
      .update(raw_token)
      .digest("hex");

    await db.query(
      "INSERT INTO password_reset_tokens (token_hash, user_id) VALUES ($1, $2)",
      [token_hash, result.rows[0].id],
    );

    await sendMail({ to: email, type: "reset-token", token: raw_token });

    res.json({
      success: true,
      message: "Email has been sent if the email is registerd.",
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const parsed = z.safeParse(
    z.object({
      password: z.string().trim().min(8),
      // user_id: z.number(),
      token: z.hex().trim(),
    }),
    req.body,
  );
  try {
    if (parsed.error)
      throw new ValidationError(fromError(parsed.error).toString());

    const { password, token } = parsed.data;

    const token_hash = crypto.createHash("sha256").update(token).digest("hex");

    await db.query("BEGIN");
    const result = await db.query(
      "SELECT * FROM password_reset_tokens WHERE token_hash=$1 AND expires_at > now()",
      [token_hash],
    );

    if (!result.rowCount) throw new ValidationError("Invalid Token");

    const password_hash = await bcrypt.hash(password, 10);

    const updateResult = await db.query(
      "UPDATE users SET password_hash=$1 WHERE id=$2 RETURNING email",
      [password_hash, result.rows[0].user_id],
    );

    if (!updateResult.rowCount)
      throw new ServerError("Failed to update password");

    await db.query("COMMIT");

    await sendMail({ to: updateResult.rows[0].email, type: "reset-success" });

    res.json({ success: true, message: "Password update successfully" });
  } catch (error) {
    await db.query("ROLLBACK");
    next(error);
  } finally {
    await db.query("DELETE FROM password_reset_tokens WHERE token_hash=$1", [
      parsed.data.token,
    ]);
  }
};
// export const resetPassword = async (
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ) => {
//   const parsed = z.safeParse(
//     z.object({
//       password: z.string().trim().min(8),
//       user_id: z.number(),
//       token: z.hex().trim(),
//     }),
//     req.body,
//   );
//   try {
//     if (parsed.error)
//       throw new ValidationError(fromError(parsed.error).toString());

//     const { password, user_id, token } = parsed.data;

//     const token_hash = crypto.createHash("sha256").update(token).digest("hex");

//     await db.query("BEGIN");
//     const result = await db.query(
//       "SELECT * FROM password_reset_tokens WHERE user_id=$1 AND token_hash=$2 AND expires_at > now()",
//       [user_id, token_hash],
//     );

//     if (!result.rowCount) throw new ValidationError("Invalid Token");

//     const password_hash = await bcrypt.hash(password, 10);

//     const updateResult = await db.query(
//       "UPDATE users SET password_hash=$1 WHERE id=$2 RETURNING email",
//       [password_hash, user_id],
//     );

//     if (!updateResult.rowCount)
//       throw new ServerError("Failed to update password");

//     await db.query("COMMIT");

//     await sendMail({ to: updateResult.rows[0].email, type: "reset-success" });

//     res.json({ success: true, message: "Password update successfully" });
//   } catch (error) {
//     await db.query("ROLLBACK");
//     next(error);
//   } finally {
//     await db.query("DELETE FROM password_reset_tokens WHERE user_id=$1", [
//       parsed.data.user_id,
//     ]);
//   }
// };

// export const logout = async (
//   req: Request,
//   res: Response,
//   next: NextFunction
// ) => {
//   try {
//     res.send(req.user);
//   } catch (error) {
//     next(error);
//   }
// };
