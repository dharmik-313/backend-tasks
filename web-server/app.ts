import express from "express";

const app = express();

app.get("/", (_req, res) => {
  res.send("HELLO WORLD");
});

app.get("/ping", (_req, res) => {
  res.send("pong");
});

app.listen(3000, () => {
  console.log("Running on 3000");
});
