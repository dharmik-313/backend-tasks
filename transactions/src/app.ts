import express, { NextFunction, Request, Response } from "express";
import usersRouter from "./routes/usersRoutes";
import postsRouter from "./routes/postsRoutes";

const app = express();

app.use(express.json());

app.use("/", usersRouter);
app.use("/posts", postsRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.log(err);
  console.error("ERROR: ", err.message || "SOMETHING WENT WRONG");
  res.status(500).send(err.message);
});

app.listen("3000", () => {
  console.log("listening on 3000");
});
