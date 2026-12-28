import nodemailer from "nodemailer";

let cachedUrl = "";
let cachedTransport = null;

function getTransport() {
  const url = process.env.SMTP_URL?.trim() || "";
  if (!url) return null;
  if (!cachedTransport || cachedUrl !== url) {
    cachedTransport = nodemailer.createTransport(url);
    cachedUrl = url;
  }
  return cachedTransport;
}

export function isMailEnabled() {
  return Boolean(process.env.SMTP_URL?.trim() && process.env.MAIL_FROM?.trim());
}

export function sendMail(to, subject, text) {
  const transport = getTransport();
  if (!transport || !process.env.MAIL_FROM?.trim()) return Promise.resolve(null);
  return transport.sendMail({ from: process.env.MAIL_FROM.trim(), to, subject, text });
}
