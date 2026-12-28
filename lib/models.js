import { mongoose } from "./db.js";

const { Schema } = mongoose;
const loose = { strict: false, timestamps: false };

const UserSchema = new Schema(
  {
    _id: String,
    name: String,
    email: { type: String, unique: true, index: true },
    password: String,
    role: { type: String, enum: ["admin", "customer"] },
    status: { type: Schema.Types.Mixed, default: 1 },
    phone: String,
    version: { type: Number, default: 0 },
    reset: String,
    expires: Number,
  },
  loose,
);

const InquirySchema = new Schema({ _id: String }, loose);
const SubmissionSchema = new Schema(
  {
    _id: String,
    until: Number,
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  loose,
);
const ContentSchema = new Schema({ _id: String }, loose);

export const User =
  mongoose.models.User || mongoose.model("User", UserSchema, "users");
export const Inquiry =
  mongoose.models.Inquiry ||
  mongoose.model("Inquiry", InquirySchema, "contact_inquiries");
export const Submission =
  mongoose.models.Submission ||
  mongoose.model("Submission", SubmissionSchema, "submissions");
export const Content =
  mongoose.models.Content ||
  mongoose.model("Content", ContentSchema, "content");

export const inquiryStatuses = [
  "New",
  "In Progress",
  "Completed",
  "Contacted",
  "Closed",
  "Under Review",
  "Resolved",
];
export const contentTypes = [
  "services",
  "hero-slides",
  "testimonials",
  "documents",
  "settings",
];
