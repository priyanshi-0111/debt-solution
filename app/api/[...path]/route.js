import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDb } from "../../../lib/db";
import {
  Content,
  Inquiry,
  Submission,
  User,
  contentTypes,
  inquiryStatuses,
} from "../../../lib/models";
import { clearSession, currentUser, setSession } from "../../../lib/auth";
import { deny, emailOf, field, hash, pw } from "../../../lib/validation";
import { pageView } from "../../../lib/page-view";
import { names } from "../../../lib/site-settings";
import { mailEnabled, sendMail } from "../../../lib/mail";

export const runtime = "nodejs";

const uploads = path.join(process.cwd(), "uploads");
const rateState =
  globalThis.__rateState || (globalThis.__rateState = new Map());
const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error) =>
  json({ error: error.message || "Request failed" }, error.status || 500);
const formObject = async (request) => {
  const form = await request.formData();
  return Object.fromEntries(
    [...form.entries()].filter(([, value]) => typeof value === "string"),
  );
};
const requestBody = async (request, pathname) => {
  if (pathname.endsWith("/content")) return {};
  const contentType = request.headers.get("content-type") || "";
  if (
    contentType.includes("multipart/form-data") ||
    contentType.includes("application/x-www-form-urlencoded")
  )
    return formObject(request);
  if (contentType.includes("application/json"))
    return request.json().catch(() => deny("Invalid JSON request."));
  return {};
};

async function requireUser(role) {
  const user = await currentUser();
  if (!user || (role && user.role !== role)) deny("Please sign in.", 401);
  return user;
}

function enforceRateLimit(request, key, limit, windowMs = 60000) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const stateKey = key + ":" + ip;
  const state = rateState.get(stateKey);
  if (!state || state.until <= now) {
    rateState.set(stateKey, { count: 1, until: now + windowMs });
    return;
  }
  if (state.count >= limit) deny("Try again later.", 429);
  state.count++;
}

async function page(pathname, user) {
  const items = await Content.find({ active: true })
    .sort({ display_order: 1 })
    .lean();
  if (pathname.startsWith("/admin/") && user?.role !== "admin")
    return json({ redirect: "/login" });
  if (
    pathname.startsWith("/customer/") &&
    pathname !== "/customer/login" &&
    (!user || user.role !== "customer")
  )
    return json({ redirect: "/customer/login" });
  if (pathname === "/customer/inquiries/create")
    return json({ redirect: "/contact" });
  const key =
    pathname === "/customer/login"
      ? "login"
      : pathname.startsWith("/reset-password/")
        ? "reset-password_token"
        : pathname
            .slice(1)
            .replaceAll("/", "_")
            .replace("debt-settlement-guidance", "debt-resolution-support") ||
          "home";
  const dashboard =
    pathname.startsWith("/admin/") ||
    (pathname.startsWith("/customer/") && pathname !== "/customer/login");
  const services = items.filter((item) => item.type === "services");
  const service = services.find(
    (item) => pathname === "/services/" + item.slug,
  );
  if (
    !service &&
    !dashboard &&
    !Object.hasOwn((await import("../../../lib/site-routes")).default, key)
  )
    return json({ error: "Page not found" }, 404);
  return json(pageView({ path: pathname, key, dashboard, items, service }));
}

async function adminData(user) {
  const [customers, inquiries, content] = await Promise.all([
    User.find({ role: "customer" })
      .select("name email phone status _id")
      .lean(),
    Inquiry.find().sort({ created_at: -1 }).lean(),
    Content.find().sort({ display_order: 1 }).lean(),
  ]);
  return {
    profile: { name: user.name, email: user.email, phone: user.phone },
    statuses: inquiryStatuses,
    names,
    customers,
    inquiries,
    content,
  };
}

async function customerData(user) {
  const inquiries = await Inquiry.find({ user_id: String(user._id) })
    .select(
      "reference_number loan_type status message outstanding_amount created_at",
    )
    .sort({ created_at: -1 })
    .lean();
  return {
    profile: { name: user.name, email: user.email, phone: user.phone },
    inquiries,
  };
}

async function saveContent(request, user) {
  const form = await request.formData();
  const b = Object.fromEntries(
    [...form.entries()].filter(([, value]) => typeof value === "string"),
  );
  if (!contentTypes.includes(b.type)) deny();
  const id = b.type === "settings" ? "settings" : b.id || randomUUID();
  const old = await Content.findOne({ _id: id, type: b.type }).lean();
  const data = {
    type: b.type,
    title: field(b.title),
    description: String(b.description || "").slice(0, 6000),
    active: b.active === "on" || b.active === "true",
    display_order: Number(b.display_order) || 0,
  };
  if (b.type === "services") {
    data.slug = field(b.slug);
    if (!/^[a-z0-9-]+$/.test(data.slug))
      deny("Use lowercase letters, digits and hyphens.");
    data.icon = String(b.icon || "fa-solid fa-handshake");
    data.long_description = String(b.long_description || "");
  }
  if (b.type === "settings") {
    data.phone = field(b.phone, 25);
    data.email = emailOf(b.email);
    data.order = field(b.order);
    for (const key of ["navy", "gold", "teal", "bg", "text"])
      data[key] = /^#[\da-f]{6}$/i.test(b[key]) ? b[key] : deny();
    for (const name of names) data[name] = String(b[name] || "").slice(0, 2000);
  }
  const file = form.get("file");
  if (file instanceof File && file.size) {
    const ext = file.name.split(".").pop().toLowerCase();
    const allowed =
      b.type === "documents"
        ? ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg", "png"]
        : ["png", "jpg", "jpeg", "webp"];
    if (!allowed.includes(ext)) deny("Unsupported file type.");
    data.file = randomUUID() + "." + ext;
    data.filename = file.name;
    await fs.mkdir(uploads, { recursive: true });
    await fs.writeFile(
      path.join(uploads, data.file),
      Buffer.from(await file.arrayBuffer()),
    );
  }
  if (b.type === "documents" && !data.file && !old?.file)
    deny("Select a file.");
  await Content.updateOne(
    { _id: id, type: b.type },
    { $set: data },
    { upsert: true },
  );
  if (old?.file && data.file)
    await fs.unlink(path.join(uploads, old.file)).catch(() => {});
  return json({});
}

export async function GET(request, { params }) {
  try {
    await connectDb();
    const parts = (await params).path || [];
    const pathname = "/" + parts.join("/");
    const user = await currentUser();
    if (pathname === "/health") return json({ ok: true });
    if (pathname.startsWith("/pages"))
      return page(pathname.slice("/pages".length) || "/", user);
    if (pathname === "/admin")
      return json(await adminData(await requireUser("admin")));
    if (pathname === "/customer")
      return json(await customerData(await requireUser("customer")));
    const mediaMatch = pathname.match(
      /^\/(?:media|documents|admin\/documents)\/([^/]+)(?:\/download)?$/,
    );
    if (mediaMatch) {
      const item = await Content.findById(mediaMatch[1]).lean();
      if (!item?.file || (!item.active && user?.role !== "admin"))
        deny("File unavailable", 404);
      const data = await fs.readFile(path.join(uploads, item.file));
      return new NextResponse(data, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${item.filename || item.file}"`,
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request, { params }) {
  try {
    await connectDb();
    const parts = (await params).path || [];
    const pathname = "/" + parts.join("/");
    const body = await requestBody(request, pathname);
    if (pathname === "/login" || pathname === "/customer/login") {
      enforceRateLimit(request, "login", 5);
      const user = await User.findOne({ email: emailOf(body.email) }).lean();
      const role = pathname === "/login" ? "admin" : "customer";
      if (
        !user?.status ||
        user.role !== role ||
        !(await bcrypt.compare(body.password || "", user.password))
      )
        deny("Invalid credentials.", 401);
      await setSession(user, body.remember === "on" || body.remember === true);
      return json({ redirect: "/" + role + "/dashboard" });
    }
    if (pathname === "/logout") {
      await clearSession();
      return json({ redirect: "/" });
    }
    if (pathname === "/contact") {
      enforceRateLimit(request, "contact", 10);
      const email = emailOf(body.email),
        phone = field(body.phone),
        amountText = field(body.outstanding_amount),
        amount = Number(amountText);
      if (
        !/^\d{10}$/.test(phone) ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 999999999999 ||
        body.consent !== "1"
      )
        deny("Check phone, amount and consent.");
      const key = hash(email + ":" + phone),
        now = Date.now();
      try {
        await Submission.create({ _id: key, until: now + 600000 });
      } catch (error) {
        if (error.code === 11000)
          deny("A similar inquiry was recently submitted.");
        throw error;
      }
      const user = await currentUser();
      const record = {
        _id: randomUUID(),
        name: field(body.name, 100),
        phone,
        email,
        loan_type: field(body.loan_type, 100),
        message: field(body.message, 3000),
        outstanding_amount: amount,
        consent: true,
        created_at: new Date().toISOString(),
        user_id: user?._id || null,
        status: "New",
        email_status: "pending",
        reference_number: "KMS-" + randomBytes(5).toString("hex").toUpperCase(),
      };
      await Inquiry.create(record);
      if (mailEnabled && process.env.CONTACT_RECEIVER) {
        try {
          await sendMail(
            process.env.CONTACT_RECEIVER,
            "New inquiry " + record.reference_number,
            JSON.stringify(record, null, 2),
          );
          await sendMail(
            email,
            "Inquiry received",
            "Thank you. Your reference is " + record.reference_number,
          );
          await Inquiry.updateOne(
            { _id: record._id },
            { $set: { email_status: "sent" } },
          );
        } catch {
          await Inquiry.updateOne(
            { _id: record._id },
            { $set: { email_status: "failed" } },
          );
        }
      }
      return json({
        message:
          "Thank you. Your inquiry has been saved. Reference: " +
          record.reference_number,
      });
    }
    if (pathname === "/forgot-password") {
      enforceRateLimit(request, "forgot-password", 3);
      const token = randomBytes(32).toString("hex");
      await User.updateOne(
        { email: emailOf(body.email), role: "admin" },
        { $set: { reset: hash(token), expires: Date.now() + 3600000 } },
      );
      if (mailEnabled && process.env.MAIL_FROM) {
        const origin = process.env.APP_URL || "http://localhost:3000";
        const admin = await User.findOne({
          email: emailOf(body.email),
          role: "admin",
        })
          .select("email")
          .lean();
        if (admin)
          await sendMail(
            admin.email,
            "Reset your password",
            origin + "/reset-password/" + token,
          );
      }
      return json({ message: "If the account exists, check your email." });
    }
    if (pathname === "/reset-password") {
      enforceRateLimit(request, "reset-password", 5);
      const result = await User.updateOne(
        {
          email: emailOf(body.email),
          role: "admin",
          reset: hash(field(body.token)),
          expires: { $gt: Date.now() },
        },
        {
          $set: { password: await pw(body) },
          $inc: { version: 1 },
          $unset: { reset: 1, expires: 1 },
        },
      );
      if (!result.matchedCount) deny("Invalid or expired link.");
      return json({ redirect: "/login" });
    }
    if (pathname.endsWith("/content"))
      return saveContent(request, await requireUser("admin"));
    if (pathname.endsWith("/profile")) {
      const user = await currentUser();
      if (!user) deny("Please sign in.", 401);
      if (body.password) {
        if (!(await bcrypt.compare(body.current_password || "", user.password)))
          deny("Incorrect current password.");
        await User.updateOne(
          { _id: user._id },
          {
            $set: { password: await pw(body) },
            $inc: { version: 1 },
            $unset: { reset: 1 },
          },
        );
      } else
        await User.updateOne(
          { _id: user._id },
          {
            $set: {
              name: field(body.name),
              email: emailOf(body.email),
              phone: String(body.phone || "").slice(0, 20),
            },
          },
        );
      return json({});
    }
    if (pathname.match(/^\/admin\/customers\/[^/]+$/)) {
      await requireUser("admin");
      await User.updateOne({ _id: parts.at(-1), role: "customer" }, [
        { $set: { status: { $not: ["$status"] } } },
      ]);
      return json({});
    }
    if (pathname.match(/^\/admin\/inquiries\/[^/]+$/)) {
      const user = await requireUser("admin");
      if (!inquiryStatuses.includes(body.status)) deny();
      const update = { $set: { status: body.status } };
      if (body.note)
        update.$push = {
          notes: {
            note: field(body.note, 2000),
            author: user.name,
            date: new Date(),
          },
        };
      await Inquiry.updateOne({ _id: parts.at(-1) }, update);
      return json({});
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDb();
    await requireUser("admin");
    const parts = (await params).path || [];
    const pathname = "/" + parts.join("/");
    if (pathname.startsWith("/admin/content/")) {
      const item = await Content.findById(parts.at(-1)).lean();
      await Content.deleteOne({ _id: parts.at(-1) });
      if (item?.file)
        await fs.unlink(path.join(uploads, item.file)).catch(() => {});
      return json({});
    }
    if (pathname.startsWith("/admin/inquiries/")) {
      await Inquiry.deleteOne({ _id: parts.at(-1) });
      return json({ redirect: "/admin/inquiries" });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    return fail(error);
  }
}
