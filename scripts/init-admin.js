import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";

if (typeof process.loadEnvFile === "function") {
  for (const envFile of [".env.local", ".env"]) {
    const fullPath = path.resolve(process.cwd(), envFile);
    if (existsSync(fullPath)) process.loadEnvFile(fullPath);
  }
}

const { connectDb, mongoose } = await import("../lib/db.js");
const { User } = await import("../lib/models.js");

try {
  await connectDb();
  if (await User.exists({ role: "admin" })) {
    console.log("An admin already exists. No changes made.");
  } else {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw new Error("Set ADMIN_EMAIL to a valid email address.");
    if (!password || password.length < 8 || Buffer.byteLength(password) > 72)
      throw new Error(
        "Use at least 8 characters and at most 72 bytes for ADMIN_PASSWORD.",
      );

    await User.create({
      _id: randomUUID(),
      name: "Administrator",
      email,
      password: await bcrypt.hash(password, 12),
      role: "admin",
      status: 1,
      version: 0,
    });
    console.log("Admin created. Remove ADMIN_PASSWORD from your environment.");
  }
} finally {
  await mongoose.disconnect().catch(() => {});
}
