import nodemailer from "nodemailer";

async function createTestAccount() {
  try {
    const account = await nodemailer.createTestAccount();

    return account;
  } catch (error) {
    console.error(error);
  }
}

const account = await createTestAccount();

const transporter = nodemailer.createTransport({
  host: account?.smtp.host,
  port: account?.smtp.port,
  secure: account?.smtp.secure,
  auth: {
    user: "mathew95@ethereal.email",
    pass: "gB4XY1neHAsW1Gvd5Y",
  },
});

try {
  const info = await transporter.sendMail({
    from: `mathew95@ethereal.email`,
    to: "test@gmail.com",
    subject: "Welcome",
    text: "HELLO",
  });
  console.log(`preview: ${nodemailer.getTestMessageUrl(info)}`);
} catch (error) {
  console.error(error);
}
