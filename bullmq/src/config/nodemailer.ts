import { createTransport } from "nodemailer";

export const transport = createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: {
    user: "mathew95@ethereal.email",
    pass: "gB4XY1neHAsW1Gvd5Y",
  },
});
