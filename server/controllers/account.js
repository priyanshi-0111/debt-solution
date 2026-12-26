import bcrypt from "bcryptjs";
import { names } from "../settings.js";
import { statuses } from "../models/Inquiry.js";
import { deny, emailOf, field, pw } from "../utils/validation.js";

export async function customer(req, res) {
  const { inquiries } = req.app.locals.models;
  const { name, email, phone, id } = req.user;
  res.json({
    profile: { name, email, phone },
    inquiries: await inquiries
      .find({ user_id: id })
      .project({
        reference_number: 1,
        loan_type: 1,
        status: 1,
        message: 1,
        outstanding_amount: 1,
        created_at: 1,
      })
      .sort({ created_at: -1 })
      .toArray(),
  });
}

export async function profile(req, res) {
  const { users } = req.app.locals.models;
  const b = req.body;
  if (b.password) {
    if (!(await bcrypt.compare(b.current_password || "", req.user.password)))
      deny("Incorrect current password.");
    await users.updateOne(
      { _id: req.user._id },
      {
        $set: { password: await pw(b) },
        $inc: { version: 1 },
        $unset: { reset: 1 },
      },
    );
    req.session.version++;
  } else
    await users.updateOne(
      { _id: req.user._id },
      {
        $set: {
          name: field(b.name),
          email: emailOf(b.email),
          phone: String(b.phone || "").slice(0, 20),
        },
      },
    );
  res.json({});
}

export async function dashboard(req, res) {
  const { users, inquiries, content } = req.app.locals.models;
  const { name, email, phone } = req.user;
  res.json({
    profile: { name, email, phone },
    statuses,
    names,
    customers: await users
      .find({ role: "customer" })
      .project({ name: 1, email: 1, phone: 1, status: 1, id: 1 })
      .toArray(),
    inquiries: await inquiries.find().sort({ created_at: -1 }).toArray(),
    content: await content.find().sort({ display_order: 1 }).toArray(),
  });
}

export async function toggleCustomer(req, res) {
  const { users } = req.app.locals.models;
  await users.updateOne({ _id: req.params.id, role: "customer" }, [
    { $set: { status: { $not: ["$status"] } } },
  ]);
  res.json({});
}
