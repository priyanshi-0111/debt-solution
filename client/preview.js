import express from "express";
import http from "node:http";
import https from "node:https";
import { resolve } from "node:path";

const app = express();
const target = new URL(process.env.API_TARGET || "http://127.0.0.1:5000");
const transport = target.protocol === "https:" ? https : http;
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || "127.0.0.1";

// Match the static host's /api rewrite, including cookies and multipart uploads.
app.use("/api", (req, res) => {
  const headers = { ...req.headers, host: target.host };
  for (const name of Object.keys(headers)) {
    if (name.startsWith("x-forwarded-")) delete headers[name];
  }
  const upstream = transport.request(
    target,
    {
      path: req.originalUrl,
      method: req.method,
      headers,
    },
    (response) => {
      res.writeHead(response.statusCode, response.headers);
      response.pipe(res);
    },
  );
  upstream.on("error", () => {
    if (!res.headersSent) res.status(502).json({ error: "API unavailable" });
    else res.destroy();
  });
  req.pipe(upstream);
});
app.use(express.static("public"));
app.get("/{*path}", (_, res) => res.sendFile(resolve("public/index.html")));
app.listen(port, host, () =>
  console.log("Client at http://" + host + ":" + port),
);
