import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { User } from "./models";

const COOKIE = "kms.session";
const secret = () => process.env.SESSION_SECRET || "development-session-secret";

function sign(value) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function encode(payload) {
  const value = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return value + "." + sign(value);
}

function decode(value) {
  const [payload, signature] = value?.split(".") || [];
  if (!payload || !signature) return null;
  const expected = sign(payload);
  if (
    signature.length !== expected.length ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  )
    return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return null;
  }
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  const session = decode(token);
  if (!session?.uid) return null;
  await import("./db").then(({ connectDb }) => connectDb());
  const user = await User.findById(session.uid).lean();
  if (!user || !user.status || (user.version || 0) !== (session.version || 0))
    return null;
  return user;
}

export async function setSession(user, remember = false) {
  const jar = await cookies();
  jar.set(COOKIE, encode({ uid: user._id, version: user.version || 0 }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: remember ? 60 * 60 * 24 * 30 : 60 * 60 * 2,
    path: "/",
  });
}

export async function clearSession() {
  (await cookies()).set(COOKIE, "", {
    httpOnly: true,
    expires: new Date(0),
    path: "/",
  });
}
