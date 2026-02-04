import nodemailer from "nodemailer";
import config from "../config/config";
import { ServerError } from "./error";

type BaseParams = {
  to: string;
};

type ResetTokenParams = BaseParams & {
  type: "reset-token";
  token: string;
};

type ResetSuccessParams = BaseParams & {
  type: "reset-success";
};

type WelcomeParams = BaseParams & {
  type: "welcome";
};

type NewLoginParams = BaseParams & {
  type: "new-login";
  ip: string;
};

type Params =
  | ResetTokenParams
  | ResetSuccessParams
  | WelcomeParams
  | NewLoginParams;

function getMailSubjectAndBody(params: Params) {
  if (!params.to) throw new ServerError("Email to not provided");

  let html: string, subject: string;

  switch (params.type) {
    case "reset-token":
      if (!params.token)
        throw new ServerError("token not received for reset mail");

      html = `We have received a request to reset your account password.
      <br>
      Click on this <a href="http://localhost:3000/reset-password?token=${params.token}">link</a>.
      <br>
      Token = ${params.token}
      `;
      subject = "Password Reset Request";
      break;
    case "reset-success":
      html = "Account password has been updated successfully";
      subject = "Password Reset Success";
      break;
    case "welcome":
      html = `You have successfully registered on the blog-app<br>`;
      subject = "Welcome to blog-app!";
      break;
    case "new-login":
      if (!params.to)
        throw new ServerError("request ip not received for new login mail");

      html = `There has been a new login on your account from ip: ${params.ip}`;
      subject = "New Login on account";
      break;
    default:
      break;
  }

  return { subject, html };
}

export const sendMail = async (params: Params) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: config.smtp_user,
        pass: config.smtp_password,
      },
    });

    const { subject, html } = getMailSubjectAndBody(params);

    await transporter.sendMail({
      from: config.smtp_user,
      to: params.to,
      subject,
      html,
    });
  } catch (error) {
    throw error;
  }
};
