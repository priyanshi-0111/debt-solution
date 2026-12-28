import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDb } from "../../../lib/db.js";
import {
  Content,
  Inquiry,
  Submission,
  User,
  contentTypes,
  inquiryStatuses,
} from "../../../lib/models.js";
import { clearSession, currentUser, setSession } from "../../../lib/auth.js";
import { deny, emailOf, field, hash, pw } from "../../../lib/validation.js";
import { pageView } from "../../../lib/page-view.js";
import { names } from "../../../lib/site-settings.js";
import { isMailEnabled, sendMail } from "../../../lib/mail.js";

export const runtime = "nodejs";

const uploads = path.resolve(process.cwd(), "uploads");
const uploadsPrefix = uploads.endsWith(path.sep) ? uploads : uploads + path.sep;
const rateState =
  globalThis.__rateState || (globalThis.__rateState = new Map());

const IMAGE_MIME_BY_EXT = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
};
const DOC_EXTS = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg", "png"];
const IMAGE_EXTS = Object.keys(IMAGE_MIME_BY_EXT);
const MAX_DOC_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const SUBMISSION_WINDOW_MS = 600000;
const RESET_WINDOW_MS = 3600000;
const MAX_RATE_ENTRIES = 5000;

const json = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

const fail = (error) => {
  if (error?.code === 11000) {
    return json({ error: "A record with that value already exists." }, 409);
  }
  const status =
    typeof error?.status === "number" && error.status >= 400 && error.status < 600
      ? error.status
      : 500;
  if (status >= 500) {
    console.error("[api error]", error);
    return json(
      { error: "Internal server error. Please try again later." },
      500,
    );
  }
  return json({ error: error.message || "Request failed" }, status);
};

const safeUploadPath = (storedName) => {
  if (typeof storedName !== "string" || !storedName.trim()) return null;
  const base = path.basename(storedName);
  if (base !== storedName || base === "." || base === "..") return null;
  const resolved = path.resolve(uploads, base);
  if (!resolved.startsWith(uploadsPrefix)) return null;
  return resolved;
};

const sanitizeDownloadName = (name) => {
  const base = path.basename(String(name || "download"));
  const ascii = base.replace(/[^\x20-\x7E]/g, "_").replace(/["\\;\r\n]/g, "_");
  return ascii.slice(0, 180) || "download";
};

const customerLoginEnabled = () => process.env.CUSTOMER_LOGIN === "true";

function enforceSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  let originHost;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    deny("Forbidden cross-origin request.", 403);
  }
  const allowedHosts = new Set();
  const hostHeader =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (hostHeader) {
    allowedHosts.add(hostHeader.split(",")[0].trim().toLowerCase());
  }
  if (process.env.APP_URL) {
    try {
      allowedHosts.add(new URL(process.env.APP_URL).host.toLowerCase());
    } catch {
      // Ignore malformed APP_URL here
    }
  }
  if (allowedHosts.size && !allowedHosts.has(originHost)) {
    deny("Forbidden cross-origin request.", 403);
  }
}

function getAppOrigin(request) {
  if (process.env.APP_URL) {
    try {
      return new URL(process.env.APP_URL).origin;
    } catch {
      // fall through
    }
  }
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host");
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (process.env.NODE_ENV === "production" ? "https" : "http");
  if (host) return `${proto}://${host}`;
  return "http://localhost:3000";
}

const formObject = async (request) => {
  const form = await request.formData();
  return Object.fromEntries(
    [...form.entries()].filter(([, value]) => typeof value === "string"),
  );
};

const requestBody = async (request, pathname) => {
  if (pathname === "/admin/content") return {};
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
  if (role === "customer" && !customerLoginEnabled())
    deny("Customer login is currently disabled.", 403);
  return user;
}

function enforceRateLimit(request, key, limit, windowMs = 60000) {
  const ip =
    request.headers
      .get("x-forwarded-for")
      ?.split(",")[0]
      ?.trim()
      .slice(0, 64) ||
    request.headers.get("x-real-ip")?.trim().slice(0, 64) ||
    "local";
  const now = Date.now();
  if (rateState.size > 500) {
    for (const [entryKey, entry] of rateState) {
      if (entry.until <= now) rateState.delete(entryKey);
    }
    if (rateState.size >= MAX_RATE_ENTRIES) {
      const oldestKey = rateState.keys().next().value;
      if (oldestKey !== undefined) rateState.delete(oldestKey);
    }
  }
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
  if (pathname === "/admin" || pathname === "/admin/") {
    return json({
      redirect: user?.role === "admin" ? "/admin/dashboard" : "/login",
    });
  }
  if (pathname === "/customer" || pathname === "/customer/") {
    if (!customerLoginEnabled()) return json({ redirect: "/" });
    return json({
      redirect:
        user?.role === "customer" ? "/customer/dashboard" : "/customer/login",
    });
  }
  if (pathname.startsWith("/admin/") && user?.role !== "admin")
    return json({ redirect: "/login" });
  if (pathname.startsWith("/customer/") && !customerLoginEnabled())
    return json({ error: "Customer login is currently disabled." }, 404);
  if (
    pathname === "/customer/register" &&
    user?.role === "customer"
  )
    return json({ redirect: "/customer/dashboard" });
  if (
    pathname.startsWith("/customer/") &&
    pathname !== "/customer/login" &&
    pathname !== "/customer/register" &&
    (!user || user.role !== "customer")
  )
    return json({ redirect: "/customer/login" });
  if (pathname === "/customer/inquiries/create")
    return json({ redirect: "/contact" });

  const items = await Content.find({ active: true })
    .sort({ display_order: 1 })
    .lean();
  const key =
    pathname === "/customer/login"
      ? "login"
      : pathname === "/customer/register"
        ? "register"
        : pathname.startsWith("/reset-password/")
          ? "reset-password_token"
          : pathname
              .slice(1)
              .replaceAll("/", "_")
              .replace("debt-settlement-guidance", "debt-resolution-support") ||
            "home";
  const dashboard =
    pathname.startsWith("/admin/") ||
    (pathname.startsWith("/customer/") &&
      pathname !== "/customer/login" &&
      pathname !== "/customer/register");
  const services = items.filter((item) => item.type === "services");
  const service = services.find(
    (item) => pathname === "/services/" + item.slug,
  );
  if (
    !service &&
    !dashboard &&
    !Object.hasOwn((await import("../../../lib/site-routes.js")).default, key)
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

async function saveContent(request) {
  const form = await request.formData();
  const b = Object.fromEntries(
    [...form.entries()].filter(([, value]) => typeof value === "string"),
  );
  if (!contentTypes.includes(b.type)) deny("Invalid content type.");
  const id = b.type === "settings" ? "settings" : b.id?.trim() || randomUUID();
  const old = await Content.findOne({ _id: id, type: b.type }).lean();
  const rawOrder = Number(b.display_order);
  const displayOrder =
    Number.isFinite(rawOrder) ? Math.trunc(rawOrder) : 0;

  const data = {
    type: b.type,
    title: field(b.title),
    description: String(b.description || "").slice(0, 6000),
    active:
      b.type === "settings" ? true : b.active === "on" || b.active === "true",
    display_order: displayOrder,
  };
  if (b.type === "services") {
    data.slug = field(b.slug);
    if (!/^[a-z0-9-]+$/.test(data.slug))
      deny("Use lowercase letters, digits and hyphens.");
    const conflict = await Content.findOne({
      type: "services",
      slug: data.slug,
      _id: { $ne: id },
    })
      .select("_id")
      .lean();
    if (conflict) deny("A service with this slug already exists.", 409);
    data.icon = String(b.icon || "fa-solid fa-handshake").slice(0, 100);
    data.long_description = String(b.long_description || "").slice(0, 12000);
  }
  if (b.type === "settings") {
    data.phone = field(b.phone, 25);
    data.email = emailOf(b.email);
    data.order = field(b.order);
    for (const key of ["navy", "gold", "teal", "bg", "text"])
      data[key] = /^#[\da-f]{6}$/i.test(b[key] || "")
        ? b[key]
        : deny(`Invalid color value for ${key}.`);
    for (const name of names) {
      const value = String(b[name] || "").trim().slice(0, 2000);
      if (
        (name === "header_color" || name === "footer_color") &&
        value &&
        !/^#[\da-f]{6}$/i.test(value)
      ) {
        deny(`Invalid color value for ${name}.`);
      }
      if (
        name === "hero_button_url" &&
        value &&
        !/^\/(?:[a-z0-9][a-z0-9/-]*)?$/i.test(value)
      ) {
        deny("Hero button URL must be a relative path starting with /.");
      }
      data[name] = value;
    }
  }

  const file = form.get("file");
  let writtenFile = null;
  if (file instanceof File && file.size > 0) {
    const isDocument = b.type === "documents";
    const allowed = isDocument ? DOC_EXTS : IMAGE_EXTS;
    const maxBytes = isDocument ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      deny(
        `File exceeds maximum allowed size (${Math.round(maxBytes / (1024 * 1024))} MB).`,
      );
    }
    const cleanName = path.basename(file.name || "");
    const dotIndex = cleanName.lastIndexOf(".");
    const ext = dotIndex > 0 ? cleanName.slice(dotIndex + 1).toLowerCase() : "";
    if (!allowed.includes(ext)) deny("Unsupported file type.");
    data.file = randomUUID() + "." + ext;
    data.filename = cleanName.slice(0, 180);
    await fs.mkdir(uploads, { recursive: true });
    writtenFile = path.join(uploads, data.file);
    await fs.writeFile(writtenFile, Buffer.from(await file.arrayBuffer()));
  }
  if (b.type === "documents" && !data.file && !old?.file) {
    deny("Select a file.");
  }

  try {
    await Content.updateOne(
      { _id: id, type: b.type },
      { $set: data },
      { upsert: true },
    );
  } catch (error) {
    if (writtenFile) await fs.unlink(writtenFile).catch(() => {});
    throw error;
  }

  if (old?.file && data.file) {
    const oldPath = safeUploadPath(old.file);
    if (oldPath) await fs.unlink(oldPath).catch(() => {});
  }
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
      /^\/(media|documents|admin\/documents)\/([^/]+)(?:\/download)?$/,
    );
    if (mediaMatch) {
      const [, kind, id] = mediaMatch;
      const item = await Content.findById(id).lean();
      if (!item?.file || (!item.active && user?.role !== "admin"))
        deny("File unavailable", 404);
      if (kind === "admin/documents" && user?.role !== "admin")
        deny("Please sign in.", 401);

      const filePath = safeUploadPath(item.file);
      if (!filePath) deny("File unavailable", 404);

      let data;
      try {
        data = await fs.readFile(filePath);
      } catch (error) {
        if (error?.code === "ENOENT") deny("File unavailable", 404);
        throw error;
      }

      if (kind === "media") {
        const ext = path.extname(item.file).slice(1).toLowerCase();
        const contentType = IMAGE_MIME_BY_EXT[ext];
        if (!contentType) deny("File unavailable", 404);
        return new NextResponse(data, {
          headers: {
            "Content-Type": contentType,
            "Content-Disposition": "inline",
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": item.active
              ? "public, max-age=300"
              : "private, no-store",
          },
        });
      }

      const safeName = sanitizeDownloadName(item.filename || item.file);
      const utf8Name = encodeURIComponent(
        path.basename(String(item.filename || item.file)),
      );
      return new NextResponse(data, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${safeName}"; filename*=UTF-8''${utf8Name}`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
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
    enforceSameOrigin(request);
    await connectDb();
    const parts = (await params).path || [];
    const pathname = "/" + parts.join("/");
    const body = await requestBody(request, pathname);

    if (pathname === "/login" || pathname === "/customer/login") {
      if (pathname === "/customer/login" && !customerLoginEnabled()) {
        deny("Customer login is currently disabled.", 403);
      }
      enforceRateLimit(request, "login", 5);
      const user = await User.findOne({ email: emailOf(body.email) }).lean();
      const role = pathname === "/login" ? "admin" : "customer";
      if (
        !user?.status ||
        user.role !== role ||
        !(await bcrypt.compare(
          typeof body.password === "string" ? body.password : "",
          user.password,
        ))
      )
        deny("Invalid credentials.", 401);
      await setSession(user, body.remember === "on" || body.remember === true);
      return json({ redirect: "/" + role + "/dashboard" });
    }

    if (pathname === "/customer/register") {
      if (!customerLoginEnabled()) {
        deny("Customer registration is currently disabled.", 403);
      }
      enforceRateLimit(request, "register", 5);
      const name = field(body.name, 100);
      const email = emailOf(body.email);
      const phone =
        typeof body.phone === "string" ? body.phone.trim() : "";
      if (phone && !/^\d{10}$/.test(phone)) {
        deny("Enter a valid 10-digit mobile number.");
      }
      const existing = await User.findOne({ email }).select("_id").lean();
      if (existing) deny("An account with this email already exists.", 409);
      const passwordHash = await pw(body);
      const newUser = {
        _id: randomUUID(),
        name,
        email,
        phone,
        password: passwordHash,
        role: "customer",
        status: 1,
        version: 0,
        created_at: new Date().toISOString(),
      };
      try {
        await User.create(newUser);
      } catch (error) {
        if (error?.code === 11000) {
          deny("An account with this email already exists.", 409);
        }
        throw error;
      }
      await setSession(newUser, body.remember === "on" || body.remember === true);
      return json({ redirect: "/customer/dashboard" }, 201);
    }

    if (pathname === "/logout") {
      await clearSession();
      return json({ redirect: "/" });
    }

    if (pathname === "/contact") {
      enforceRateLimit(request, "contact", 10);
      const email = emailOf(body.email);
      const phone = field(body.phone, 20);
      const amountText = field(body.outstanding_amount, 20);
      const amount = Number(amountText);
      if (
        !/^\d{10}$/.test(phone) ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > 999999999999 ||
        body.consent !== "1"
      )
        deny("Check phone, amount and consent.");

      const key = hash(email + ":" + phone);
      const now = Date.now();
      const expiresAt = new Date(now + SUBMISSION_WINDOW_MS);
      const existing = await Submission.findById(key).lean();
      if (existing && (existing.until || 0) > now) {
        deny("A similar inquiry was recently submitted.");
      }
      if (existing) {
        await Submission.updateOne(
          { _id: key },
          { $set: { until: now + SUBMISSION_WINDOW_MS, expiresAt } },
        );
      } else {
        try {
          await Submission.create({
            _id: key,
            until: now + SUBMISSION_WINDOW_MS,
            expiresAt,
          });
        } catch (error) {
          if (error?.code === 11000)
            deny("A similar inquiry was recently submitted.");
          throw error;
        }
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
        user_id: user?._id ? String(user._id) : null,
        status: "New",
        email_status: "pending",
        reference_number: "KMS-" + randomBytes(5).toString("hex").toUpperCase(),
      };
      await Inquiry.create(record);

      if (isMailEnabled() && process.env.CONTACT_RECEIVER) {
        const adminMessage = [
          `Reference: ${record.reference_number}`,
          `Name: ${record.name}`,
          `Email: ${record.email}`,
          `Phone: ${record.phone}`,
          `Loan Type: ${record.loan_type}`,
          `Outstanding Amount: INR ${record.outstanding_amount}`,
          `Submitted At: ${record.created_at}`,
          "",
          "Message:",
          record.message,
        ].join("\n");
        try {
          await sendMail(
            process.env.CONTACT_RECEIVER,
            "New inquiry " + record.reference_number,
            adminMessage,
          );
          await sendMail(
            email,
            "Inquiry received — " + record.reference_number,
            `Thank you for contacting Karza Mukt Solution.\nYour reference number is ${record.reference_number}. Our team will review your inquiry and reach out shortly.`,
          );
          await Inquiry.updateOne(
            { _id: record._id },
            { $set: { email_status: "sent" } },
          );
        } catch (mailError) {
          console.error("[mail error]", mailError);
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
      const email = emailOf(body.email);
      const token = randomBytes(32).toString("hex");
      const updateResult = await User.updateOne(
        { email, role: "admin" },
        { $set: { reset: hash(token), expires: Date.now() + RESET_WINDOW_MS } },
      );
      if (isMailEnabled() && updateResult.matchedCount > 0) {
        const origin = getAppOrigin(request);
        try {
          await sendMail(
            email,
            "Reset your password",
            `Use the link below to reset your password (valid for 1 hour):\n${origin}/reset-password/${token}`,
          );
        } catch (mailError) {
          console.error("[forgot-password mail error]", mailError);
        }
      }
      return json({ message: "If the account exists, check your email." });
    }

    if (pathname === "/reset-password") {
      enforceRateLimit(request, "reset-password", 5);
      const token = field(body.token, 128);
      if (!/^[a-f0-9]{64}$/i.test(token)) deny("Invalid or expired link.");
      const result = await User.updateOne(
        {
          email: emailOf(body.email),
          role: "admin",
          reset: hash(token),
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

    if (pathname === "/admin/content") {
      await requireUser("admin");
      return saveContent(request);
    }

    if (pathname === "/admin/profile" || pathname === "/customer/profile") {
      const role = pathname === "/admin/profile" ? "admin" : "customer";
      const user = await requireUser(role);
      if (
        body.current_password !== undefined ||
        body.password !== undefined ||
        body.password_confirmation !== undefined
      ) {
        if (
          !(await bcrypt.compare(
            typeof body.current_password === "string"
              ? body.current_password
              : "",
            user.password,
          ))
        )
          deny("Incorrect current password.");
        const nextVersion = (user.version || 0) + 1;
        await User.updateOne(
          { _id: user._id },
          {
            $set: { password: await pw(body), version: nextVersion },
            $unset: { reset: 1, expires: 1 },
          },
        );
        await setSession({ ...user, version: nextVersion });
      } else {
        const nextEmail = emailOf(body.email);
        const existing = await User.findOne({
          email: nextEmail,
          _id: { $ne: user._id },
        })
          .select("_id")
          .lean();
        if (existing) deny("Email address is already in use.", 409);
        await User.updateOne(
          { _id: user._id },
          {
            $set: {
              name: field(body.name),
              email: nextEmail,
              phone: String(body.phone || "").trim().slice(0, 20),
            },
          },
        );
      }
      return json({});
    }

    if (pathname.match(/^\/admin\/customers\/[^/]+$/)) {
      await requireUser("admin");
      const result = await User.updateOne(
        { _id: parts.at(-1), role: "customer" },
        [{ $set: { status: { $not: ["$status"] } } }],
      );
      if (!result.matchedCount) deny("Customer not found.", 404);
      return json({});
    }

    if (pathname.match(/^\/admin\/inquiries\/[^/]+$/)) {
      const user = await requireUser("admin");
      if (!inquiryStatuses.includes(body.status)) deny("Invalid status.");
      const update = { $set: { status: body.status } };
      if (typeof body.note === "string" && body.note.trim()) {
        update.$push = {
          notes: {
            note: field(body.note, 2000),
            author: user.name,
            date: new Date(),
          },
        };
      }
      const result = await Inquiry.updateOne({ _id: parts.at(-1) }, update);
      if (!result.matchedCount) deny("Inquiry not found.", 404);
      return json({});
    }

    return json({ error: "Not found" }, 404);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    enforceSameOrigin(request);
    await connectDb();
    await requireUser("admin");
    const parts = (await params).path || [];
    const pathname = "/" + parts.join("/");
    if (pathname.match(/^\/admin\/content\/[^/]+$/)) {
      const item = await Content.findById(parts.at(-1)).lean();
      if (!item) deny("Content item not found.", 404);
      await Content.deleteOne({ _id: parts.at(-1) });
      if (item.file) {
        const filePath = safeUploadPath(item.file);
        if (filePath) await fs.unlink(filePath).catch(() => {});
      }
      return json({});
    }
    if (pathname.match(/^\/admin\/inquiries\/[^/]+$/)) {
      const result = await Inquiry.deleteOne({ _id: parts.at(-1) });
      if (!result.deletedCount) deny("Inquiry not found.", 404);
      return json({ redirect: "/admin/inquiries" });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) {
    return fail(error);
  }
}
