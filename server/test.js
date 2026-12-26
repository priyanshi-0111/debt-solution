import { chromium } from "playwright-core";
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
const uri =
  "mongodb://127.0.0.1:27017/kms_test_" + randomUUID().replaceAll("-", "");
const client = await new MongoClient(uri).connect(),
  db = client.db();
const password = randomUUID();
const origin = "http://127.0.0.1:3139";
let server, frontend, browser;
try {
  for (const secret of [password, randomUUID()]) {
    execFileSync(process.execPath, ["init-admin.js"], {
      env: {
        ...process.env,
        MONGO_URI: uri,
        ADMIN_EMAIL: "test@example.com",
        ADMIN_PASSWORD: secret,
      },
    });
  }
  assert.equal(
    await db.collection("users").countDocuments({ role: "admin" }),
    1,
  );
  server = spawn(process.execPath, ["server.js"], {
    env: {
      ...process.env,
      MONGO_URI: uri,
      CUSTOMER_LOGIN: "true",
      PORT: "3140",
      APP_URL: origin,
      HOST: "127.0.0.1",
      NODE_ENV: "test",
      SMTP_URL: "",
    },
  });
  server.stderr.pipe(process.stderr);
  await new Promise((ok, fail) => {
    server.stdout.once("data", ok);
    server.once("exit", () => fail(Error("Server exited")));
  });

  frontend = spawn(process.execPath, ["preview.js"], {
    cwd: "../client",
    env: {
      ...process.env,
      PORT: "3139",
      HOST: "127.0.0.1",
      API_TARGET: "http://127.0.0.1:3140",
    },
  });
  frontend.stderr.pipe(process.stderr);
  await new Promise((ok, fail) => {
    frontend.stdout.once("data", ok);
    frontend.once("exit", () => fail(Error("Client exited")));
  });
  assert.equal((await fetch(origin + "/api/health")).status, 200);
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e);
  });
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(origin + "/")
      ? r.continue()
      : r.abort(),
  );
  const visit = async (path) => {
    await page.goto(origin + path);
    await page.waitForSelector("main > *");
    console.log(path, (await page.locator("main").innerText()).slice(0, 35));
  };
  for (const p of [
    "/",
    "/about",
    "/services",
    "/services/financial-consultation",
    "/faqs",
    "/documents",
    "/privacy-policy",
    "/terms-and-conditions",
    "/financial-disclaimer",
    "/how-it-works",
    "/forgot-password",
    "/reset-password/token",
    "/contact",
  ])
    await visit(p);
  const fill = async (values) => {
    for (const [key, v] of Object.entries(values))
      await page.fill("[name=" + key + "]", v);
  };
  await fill({
    name: "Example",
    email: "test@example.com",
    phone: "1234567890",
    outstanding_amount: "50",
    message: "Test inquiry",
  });
  await page.selectOption("select", { index: 1 });
  await page.check("[name=consent]");
  await page.locator("form button").last().click();
  await page
    .getByText(/Thank you/)
    .first()
    .waitFor();
  assert.equal(await db.collection("contact_inquiries").countDocuments(), 1);
  await visit("/admin/dashboard");
  assert.equal(page.url(), origin + "/login");
  await fill({ email: "test@example.com", password });
  await page.click("button[type=submit]");
  await page.waitForURL("**/admin/dashboard");
  await page.click(".entry");
  await page.selectOption("select", "Resolved");
  await fill({ note: "Test note" });
  await page.click("text=Update inquiry");
  await page.getByText(/Administrator — Test note/).waitFor();
  await visit("/admin/documents");
  await page.click("summary");
  await fill({ title: "Sample" });
  await page.setInputFiles("input[type=file]", {
    name: "example.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4"),
  });
  await page.click("text=Save");
  await page.getByText(/Sample · Published/).waitFor();
  const item = await db.collection("content").findOne({ type: "documents" });
  assert.equal(
    await (
      await fetch(origin + "/api/documents/" + item._id + "/download")
    ).text(),
    "%PDF-1.4",
  );
  await page.getByText(/Sample · Published/).click();
  page.once("dialog", (d) => d.accept());
  await page.click("text=Delete");
  await page.waitForFunction(
    () => document.querySelectorAll("details").length === 1,
  );
  await visit("/admin/settings");
  await fill({ title: "Test", phone: "1234567890", email: "test@example.com" });
  await page.click("details summary");
  await fill({ hero_heading: "Updated heading" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByText("Delete", { exact: true }).waitFor();
  await visit("/");
  await page.getByText("Updated heading").waitFor();
  await db.collection("users").insertOne({
    _id: "2",
    id: 2,
    name: "Customer",
    email: "customer@example.com",
    password: bcrypt.hashSync(password, 8),
    role: "customer",
    status: 1,
  });
  await visit("/customer/login");
  await fill({ email: "customer@example.com", password });
  await page.click("button[type=submit]");
  await page.waitForURL("**/customer/dashboard");
  await page.getByText("No inquiries found").waitFor();
  assert.equal((await page.request.get(origin + "/api/admin")).status(), 401);
  assert.equal(errors.length, 0);
  console.log("Passed");
} finally {
  await browser?.close();
  frontend?.kill();
  server?.kill();
  await db.dropDatabase();
  await client.close();
}
