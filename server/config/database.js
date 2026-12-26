import { MongoClient } from "mongodb";
export function createClient() {
  return new MongoClient(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/karza_mern",
  );
}
