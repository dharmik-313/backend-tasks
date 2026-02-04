import express from "express";
import { generateToken, verifyToken } from "./utils/jwt";
import users from "./data/users.json";
import { authenticate } from "./middleware/auth";

import projectsRouter from "./routes/projects";
import productsRouter from "./routes/products";

const app = express();
app.use(express.json());

app.post("/login", (req, res) => {
  if (!req.body) return res.status(400).json({ message: "invalid data" });
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "invalid data" });

  const user = users.find((user) => user.email === email);

  if (!user || user.password !== password)
    return res.status(400).json({ message: "invalid email or password" });

  const token = generateToken({ user });

  res.setHeader("Authorization", `Bearer ${token}`);

  res.status(200).json({ message: token });
});

app.use(projectsRouter);
app.use(productsRouter);

app.get("/ping", authenticate, (_req, res) => {
  res.send("pong");
});

app.listen(3000, () => {
  console.log("listening on 3000");
});
