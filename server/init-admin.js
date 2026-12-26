import { createClient } from "./config/database.js";
import { userModel } from "./models/index.js";
import bcrypt from "bcryptjs";

const client = createClient();
try {
  const users = await userModel(client.db());
  if (await users.findOne({ role: "admin" })) {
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
    await users.insertOne({
      _id: "initial-admin",
      name: "Administrator",
      email,
      password: await bcrypt.hash(password, 12),
      role: "admin",
      status: 1,
    });
    console.log("Admin created. Remove ADMIN_PASSWORD from your environment.");
  }
} finally {
  await client.close();
}
