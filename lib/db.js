import mongoose from "mongoose";

let cached = globalThis.__mongoose;
if (!cached) {
  cached = globalThis.__mongoose = { connection: null, promise: null };
}

export async function connectDb() {
  if (cached.connection && mongoose.connection.readyState === 1) {
    return cached.connection;
  }
  const mongoUri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/karza_mern";
  if (!cached.promise || mongoose.connection.readyState === 0) {
    cached.promise = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
      .catch((error) => {
        cached.promise = null;
        cached.connection = null;
        throw error;
      });
  }
  cached.connection = await cached.promise;
  return cached.connection;
}

export { mongoose };
