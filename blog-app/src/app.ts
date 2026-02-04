import express from "express";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import { errorHandler } from "./middlewares/errorHandler";
import passport from "./auth/passport";
import logger from "./utils/logger";
import { rateLimitHandler } from "./middlewares/rateLimitHandler";

import routerV2 from "./routes/v2/router";
import router from "./routes/v1/router";
import authRoutes from "./routes/auth";
import { authHandler } from "./middlewares/authHandler";
import { rbacHandler } from "./middlewares/rbacHandler";

const app = express();
app.use(
  morgan(":method :url :status :response-time ms :res[content-length]", {
    stream: { write: (msg) => logger.http(msg.trim()) },
  }),
);

const authLimiter = rateLimit({
  windowMs: 1 * 1000,
  limit: 1,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
});

app.use(express.json());
app.use(passport.initialize());

// CUSTOM RATE LIMIT
// app.use(rateLimitHandler(2, 6 * 1000));
// express-rate-limit
// app.use(limiter);

app.use("/auth", authLimiter, authRoutes);

app.use("/v1", router);
app.use("/v2", routerV2);

app.get("/ping", (req, res) => {
  res.send("pong");
});
app.use(errorHandler);

export default app;
