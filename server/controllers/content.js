import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { names } from "../settings.js";
import { types } from "../models/Content.js";
import { deny, emailOf, field } from "../utils/validation.js";

export async function save(req, res) {
  const { content } = req.app.locals.models;
  const b = req.body,
    type = b.type;
  if (!types.includes(type)) deny();
  const _id = type === "settings" ? "settings" : b.id || randomUUID();
  const old = await content.findOne({ _id, type });
  const data = {
    type,
    title: field(b.title),
    description: String(b.description || "").slice(0, 6000),
    active: !!b.active,
    display_order: Number(b.display_order) || 0,
  };
  if (type === "services") {
    data.slug = field(b.slug);
    if (!/^[a-z0-9-]+$/.test(data.slug))
      deny("Use lowercase letters, digits and hyphens.");
    data.icon = String(b.icon || "fa-solid fa-handshake");
    data.long_description = String(b.long_description || "");
  }
  if (type === "settings") {
    data.phone = field(b.phone, 25);
    data.email = emailOf(b.email);
    for (const k of ["navy", "gold", "teal", "bg", "text"])
      data[k] = /^#[\da-f]{6}$/i.test(b[k]) ? b[k] : deny();
    data.order = field(b.order);
    for (const name of names) data[name] = String(b[name] || "").slice(0, 2000);
  }
  if (req.file) {
    const file = req.file,
      ext = file.originalname.split(".").pop().toLowerCase();
    if (
      !(
        type === "documents"
          ? ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg", "png"]
          : ["png", "jpg", "jpeg", "webp"]
      ).includes(ext)
    )
      deny("Unsupported file type.");
    data.file = randomUUID() + "." + ext;
    data.filename = file.originalname;
    await fs.promises.writeFile("uploads/" + data.file, file.buffer);
  }
  if (type === "documents" && !data.file && !old?.file) deny("Select a file.");
  await content.updateOne({ _id, type }, { $set: data }, { upsert: true });
  if (old?.file && data.file)
    await fs.promises.unlink("uploads/" + old.file).catch(() => {});
  res.json({});
}

export async function remove(req, res) {
  const { content } = req.app.locals.models;
  const item = await content.findOneAndDelete({ _id: req.params.id });
  if (item?.file)
    await fs.promises.unlink("uploads/" + item.file).catch(() => {});
  res.json({});
}

export async function download(req, res) {
  const { content } = req.app.locals.models;
  const item = await content.findOne({ _id: req.params.id });
  if (!item?.file || (!item.active && req.user?.role !== "admin"))
    deny("File unavailable", 404);
  res.set("X-Content-Type-Options", "nosniff");
  if (item.type === "documents")
    return res.download("uploads/" + item.file, item.filename);
  res.sendFile(item.file, { root: "uploads" });
}
