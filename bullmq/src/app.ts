import express from "express";
import { notificationQueue, mailQueue } from "./bullmq/queues";

const app = express();

app.use(express.json());

app.post("/mail", async (req, res) => {
  const { subject, body, to, priority } = req.body;

  if (!subject || !body || !to) return res.status(400).send("Invalid data");

  await mailQueue.add(
    "new-mail",
    { to, subject, body },
    { priority: priority ?? 1 },
  );

  res.send("SUCCESS");
});

app.get("/ping", (_req, res) => {
  res.send("pong");
});

app.post("/notification", async (req, res) => {
  const { title, message, priority } = req.body;

  if (!title || !message) return res.status(400).send("Invalid data");

  await notificationQueue.add(
    "new-notification",
    { title, message },
    { priority: priority ?? 1 },
  );

  res.send("SUCCESS");
});

app.listen(3000, () => {
  console.log("Listening on 3000");
});
