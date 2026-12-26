import nodemailer from "nodemailer";
import { env } from "../config/app.js";
export const mail = env.SMTP_URL && nodemailer.createTransport(env.SMTP_URL);
export const send = (to, subject, text) =>
  mail.sendMail({ from: env.MAIL_FROM, to, subject, text });
