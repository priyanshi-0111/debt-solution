import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/karza_mern";

let cached = globalThis.__mongoose;
if (!cached) {
  cached = globalThis.__mongoose = { connection: null, promise: null };
}

export async function connectDb() {
  if (cached.connection) return cached.connection;
  cached.promise ??= mongoose.connect(MONGO_URI);
  cached.connection = await cached.promise;
  return cached.connection;
}

export { mongoose };
