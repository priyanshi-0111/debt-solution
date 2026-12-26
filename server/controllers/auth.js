import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { origin } from "../config/app.js";
import { mail, send } from "../services/mail.js";
import { deny, emailOf, field, hash, pw } from "../utils/validation.js";

export async function login(req, res) {
  const { users } = req.app.locals.models;
  const u = await users.findOne({ email: emailOf(req.body.email) });
  if (
    !u?.status ||
    u.role !== (req.path === "/api/login" ? "admin" : "customer") ||
    typeof req.body.password !== "string" ||
    !(await bcrypt.compare(req.body.password, u.password))
  )
    deny("Invalid credentials.", 401);
  req.session.regenerate((err) => {
    if (err) return res.sendStatus(500);
    req.session.uid = u._id;
    req.session.version = u.version || 0;
    if (req.body.remember) req.session.cookie.maxAge = 30 * 86400000;
    res.json({ redirect: "/" + u.role + "/dashboard" });
  });
}

export async function logout(req, res) {
  req.session.destroy(() => res.json({ redirect: "/" }));
}

export async function forgotPassword(req, res) {
  const { users } = req.app.locals.models;
  if (!mail) deny("Password email requires SMTP configuration.", 503);
  const email = emailOf(req.body.email),
    token = randomBytes(32).toString("hex");
  const u = await users.findOneAndUpdate(
    { email, role: "admin" },
    { $set: { reset: hash(token), expires: Date.now() + 3600000 } },
  );
  if (u)
    await send(
      email,
      "Reset your password",
      origin + "/reset-password/" + token,
    );
  res.json({ message: "If the account exists, check your email." });
}

export async function resetPassword(req, res) {
  const { users } = req.app.locals.models;
  const b = req.body;
  const result = await users.updateOne(
    {
      email: emailOf(b.email),
      role: "admin",
      reset: hash(field(b.token)),
      expires: { $gt: Date.now() },
    },
    {
      $set: { password: await pw(b) },
      $inc: { version: 1 },
      $unset: { reset: 1, expires: 1 },
    },
  );
  if (!result.matchedCount) deny("Invalid or expired link.");
  res.json({ redirect: "/login" });
}
