import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { User } from "./models.js";

const COOKIE = "kms.session";
const SHORT_SESSION_SECONDS = 60 * 60 * 2;
const LONG_SESSION_SECONDS = 60 * 60 * 24 * 30;

function secret() {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set to a random value of at least 16 characters in production.");
  }
  return configured || "development-session-secret";
}

function cookieSecure() {
  if (process.env.APP_URL) return process.env.APP_URL.startsWith("https://");
  return process.env.NODE_ENV === "production";
}

function sign(value) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function encode(payload) {
  const value = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return value + "." + sign(value);
}

function decode(value) {
  if (typeof value !== "string") return null;
  const parts = value.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;
  let expected;
  try {
    expected = sign(payload);
  } catch {
    return null;
  }
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf))
    return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!parsed?.uid || typeof parsed.exp !== "number" || Date.now() >= parsed.exp)
      return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  const session = decode(token);
  if (!session?.uid) return null;
  const { connectDb } = await import("./db.js");
  await connectDb();
  const user = await User.findById(session.uid).lean();
  if (!user || !user.status || (user.version || 0) !== (session.version || 0))
    return null;
  return user;
}

export async function setSession(user, remember = false) {
  const jar = await cookies();
  const maxAge = remember ? LONG_SESSION_SECONDS : SHORT_SESSION_SECONDS;
  jar.set(
    COOKIE,
    encode({
      uid: String(user._id),
      version: user.version || 0,
      exp: Date.now() + maxAge * 1000,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(),
      maxAge,
      path: "/",
    },
  );
}

export async function clearSession() {
  (await cookies()).set(COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    maxAge: 0,
    expires: new Date(0),
    path: "/",
  });
}
