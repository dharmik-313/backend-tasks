import express from "express";
import path from "node:path";
import dotenv from "dotenv";

const app = express();

dotenv.config();

app.use(express.json());
app.use(express.static("public"));

app.post("/login", async (req, res) => {
  const { token } = req.body;

  if (!token)
    return res.status(400).json({ success: false, message: "Invalid captcha" });

  const captchaParams = new URLSearchParams({
    secret: process.env.SECRET_KEY!,
    response: token,
  });
  const verifyURL = `https://www.google.com/recaptcha/api/siteverify?${captchaParams}`;

  const captcha = await fetch(verifyURL, {
    method: "POST",
  });
  const json: { success: boolean } = await captcha.json();

  if (!json.success)
    return res.json({ success: false, message: "Captcha Failed" });

  res.send("HII");
});

app.get("/ping", (_req, res) => {
  res.send("pong");
});

app.listen(3000, () => {
  console.log("Listening on 3000");
});
