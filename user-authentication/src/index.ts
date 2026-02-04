import express, { NextFunction, Request, Response } from "express";
import passport from "./auth/passport";
import session from "express-session";
import { errorHandler } from "./middlewares/errorHandler";
import { getUser, logIn, logOut, signUp } from "./controller/authController";
import { appendFile } from "node:fs/promises";
import { config } from "./utils/config";

const app = express();

app.use(express.json());
app.use(
  session({
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  }),
);

app.use(passport.initialize());
app.use(passport.session());

const isAuthenticated = (req: Request, res: any, next: NextFunction) => {
  if (req.isAuthenticated()) return next();

  return res.status(401).json({ success: false, message: "Not Authenticated" });
};

// ROUTES
app.post("/login", passport.authenticate("local"), logIn);

app.get("/logout", isAuthenticated, logOut);

app.post("/signup", signUp);

app.get("/users/:id", isAuthenticated, getUser);

app.get("/ping", async (_req, res) => {
  res.send("pong");
});

app.get("/secret", isAuthenticated, (req, res) => {
  console.log(req.user);
  res.send("HELLO THERE!");
});

app.post("/write", isAuthenticated, async (req, res) => {
  const { data } = req.body;

  const path = __dirname + "/file.txt";
  await appendFile(path, data ?? "HELLO FROM DOCKER");

  res.send("DONE");
});

app.use(errorHandler);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
