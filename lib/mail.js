import nodemailer from "nodemailer";

const transport = process.env.SMTP_URL ? nodemailer.createTransport(process.env.SMTP_URL) : null;

export const mailEnabled = Boolean(transport);

export function sendMail(to, subject, text) {
  if (!transport) return Promise.resolve(null);
  return transport.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
}
