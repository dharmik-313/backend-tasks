import { NextFunction, Request, Response } from "express";

export const rateLimitHandler = (
  limit: number = 10,
  windowMs: number = 60 * 60 * 1000,
) => {
  const requests = new Map();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip;
    const now = Date.now();

    if (!requests.has(ip)) {
      requests.set(ip, { start: now, count: 1 });
      return next();
    }

    const { start, count } = requests.get(ip);

    if (now - start < windowMs) {
      if (count >= limit)
        return res
          .status(429)
          .setHeader("retry-after", Math.round((start + windowMs - now) / 1000))
          .json({ success: false, message: "Rate limit exceeded" });
    } else {
      requests.set(ip, { start: now, count: 1 });
      return next();
    }

    requests.set(ip, { start, count: count + 1 });

    next();
  };
};

export const rateLimitHandlerId = (
  limit: number = 10,
  windowMs: number = 60 * 60 * 1000,
) => {
  const requests = new Map();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip;
    const id = (req.user as { id: string }).id;
    const now = Date.now();

    const key = `${ip}:${id}`;

    if (!requests.has(key)) {
      requests.set(key, { start: now, count: 1 });
      return next();
    }

    const { start, count } = requests.get(key);

    if (now - start < windowMs) {
      if (count >= limit)
        return res
          .status(429)
          .setHeader("retry-after", Math.round((start + windowMs - now) / 1000))
          .json({ success: false, message: "Rate limit exceeded" });
    } else {
      requests.set(key, { start: now, count: 1 });
      return next();
    }

    requests.set(key, { start, count: count + 1 });

    next();
  };
};
