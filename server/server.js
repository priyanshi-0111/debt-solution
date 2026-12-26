import express from "express";
import session from "express-session";
import { MongoStore } from "connect-mongo";
import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { env, production, origin } from "./config/app.js";
import { createClient } from "./config/database.js";
import { initModels } from "./models/index.js";
import { authenticate } from "./middleware/auth.js";
import { handleError } from "./middleware/error.js";
import api from "./routes/api.js";

const port = Number(env.PORT || 5000);
if (production && (!env.SESSION_SECRET || !origin.startsWith("https://")))
  throw Error("Set SESSION_SECRET and an HTTPS APP_URL in production.");
const client = await createClient().connect();
const db = client.db();
const app = express();
app.locals.models = await initModels(db);
if (env.TRUST_PROXY_HOPS) app.set("trust proxy", Number(env.TRUST_PROXY_HOPS));
await fs.promises.mkdir("uploads", { recursive: true });
app.get("/api/health", (_, res) => res.json({ ok: true }));

app.use(express.urlencoded({ extended: false }), express.json());
app.use(
  session({
    name: "kms.sid",
    store: MongoStore.create({ client, dbName: db.databaseName }),
    secret: env.SESSION_SECRET || randomBytes(48).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: production,
      sameSite: "lax",
      httpOnly: true,
      maxAge: 7200000,
    },
  }),
);
app.use(authenticate);
app.use(api);
app.use(handleError);
app.listen(port, env.HOST || "127.0.0.1", () =>
  console.log("API listening on port " + port),
);
