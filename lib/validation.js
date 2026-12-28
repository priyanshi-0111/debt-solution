import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";

export const deny = (message = "Invalid input", status = 400) => {
  throw Object.assign(Error(message), { status });
};
export const field = (v, max = 150) =>
  typeof v === "string" && v.trim() && v.length <= max ? v.trim() : deny();
export const emailOf = (v) => {
  const value = field(v, 254);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ? value.toLowerCase()
    : deny("Invalid email");
};
export const hash = (v) => createHash("sha256").update(v).digest("hex");
export const pw = async (b) => {
  if (
    typeof b.password !== "string" ||
    b.password.length < 8 ||
    Buffer.byteLength(b.password) > 72 ||
    b.password !== b.password_confirmation
  )
    deny("Use matching passwords of 8–72 bytes.");
  return bcrypt.hash(b.password, 12);
};
