import { env, origin, production, customerEnabled } from "../config/app.js";
import { deny } from "../utils/validation.js";

export async function authenticate(req, res, next) {
  const { users } = req.app.locals.models;
  if (
    req.method !== "GET" &&
    req.method !== "HEAD" &&
    req.get("origin") !== origin &&
    (production || env.APP_URL || req.get("origin") !== "http://localhost:5173")
  )
    deny("Invalid origin", 403);
  if (req.session.uid) {
    const u = await users.findOne({ _id: req.session.uid });
    if (u?.status && (u.version || 0) === req.session.version) req.user = u;
  }
  res.set("Cache-Control", "no-store");
  next();
}

export function requireCustomer(req, res, next) {
  if (!customerEnabled) return res.sendStatus(404);
  if (
    req.path === "/login" ||
    (req.user?.role === "customer" && req.user.id != null)
  )
    return next();
  deny("Sign in required", 401);
}

export const requireAdmin = (req, res, next) =>
  req.user?.role === "admin" ? next() : deny("Please sign in.", 401);
