import { transport } from "../config/nodemailer";

export async function mail(to: string, subject: string, html: string) {
  try {
    await transport.sendMail({
      to,
      from: "mathew95@ethereal.email",
      subject,
      html,
    });
  } catch (error) {
    throw error;
  }
}
