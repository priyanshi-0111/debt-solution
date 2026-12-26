import { randomBytes, randomUUID } from "node:crypto";
import { env } from "../config/app.js";
import { statuses } from "../models/Inquiry.js";
import { mail, send } from "../services/mail.js";
import { deny, emailOf, field, hash } from "../utils/validation.js";

export async function contact(req, res) {
  const { inquiries, submissions } = req.app.locals.models;
  const b = req.body,
    email = emailOf(b.email),
    phone = field(b.phone),
    outstanding_amount = Number(field(b.outstanding_amount));
  if (
    !/^\d{10}$/.test(phone) ||
    !(outstanding_amount >= 0 && outstanding_amount <= 999999999999) ||
    b.consent !== "1"
  )
    deny("Check phone, amount and consent.");
  const record = {
    _id: randomUUID(),
    name: field(b.name, 100),
    phone,
    email,
    loan_type: field(b.loan_type, 100),
    message: field(b.message, 3000),
    outstanding_amount,
    consent: true,
    created_at: new Date().toISOString(),
    user_id: req.user?.id ?? null,
    status: "New",
    email_status: "pending",
    reference_number: "KMS-" + randomBytes(5).toString("hex").toUpperCase(),
  };
  const key = hash(email + ":" + phone);
  try {
    await submissions.updateOne(
      { _id: key, until: { $lt: Date.now() } },
      { $set: { until: Date.now() + 600000 } },
      { upsert: true },
    );
  } catch (e) {
    if (e.code === 11000) deny("A similar inquiry was recently submitted.");
    throw e;
  }
  await inquiries.insertOne(record);
  let email_status = "failed";
  if (mail && env.CONTACT_RECEIVER)
    try {
      await send(
        env.CONTACT_RECEIVER,
        "New inquiry " + record.reference_number,
        JSON.stringify(record, null, 2),
      );
      await send(
        email,
        "Inquiry received",
        "Thank you. Your reference is " + record.reference_number,
      );
      email_status = "sent";
    } catch {
      console.warn("Email delivery failed");
    }
  await inquiries.updateOne({ _id: record._id }, { $set: { email_status } });
  res.json({
    message:
      "Thank you. Your inquiry has been saved. Reference: " +
      record.reference_number,
  });
}

export async function update(req, res) {
  const { inquiries } = req.app.locals.models;
  const { status, note } = req.body;
  if (!statuses.includes(status)) deny();
  const update = { $set: { status } };
  if (note)
    update.$push = {
      notes: {
        note: field(note, 2000),
        author: req.user.name,
        date: new Date(),
      },
    };
  await inquiries.updateOne({ _id: req.params.id }, update);
  res.json({});
}

export async function remove(req, res) {
  const { inquiries } = req.app.locals.models;
  await inquiries.deleteOne({ _id: req.params.id });
  res.json({ redirect: "/admin/inquiries" });
}
