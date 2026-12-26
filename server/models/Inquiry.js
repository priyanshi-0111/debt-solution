export const statuses = [
  "New",
  "In Progress",
  "Completed",
  "Contacted",
  "Closed",
  "Under Review",
  "Resolved",
];

export default {
  bsonType: "object",
  required: [
    "name", "phone", "email", "loan_type", "message", "outstanding_amount",
    "consent", "created_at", "status", "email_status", "reference_number",
  ],
  properties: {
    name: { bsonType: "string", minLength: 1 },
    phone: { bsonType: "string", pattern: "^[0-9]{10}$" },
    email: { bsonType: "string" },
    loan_type: { bsonType: "string" },
    message: { bsonType: "string", maxLength: 3000 },
    outstanding_amount: { bsonType: "number", minimum: 0, maximum: 999999999999 },
    consent: { enum: [true] },
    created_at: { bsonType: "string" },
    status: { enum: statuses },
    email_status: { enum: ["pending", "sent", "failed"] },
    reference_number: { bsonType: "string" },
    notes: {
      bsonType: "array",
      items: {
        bsonType: "object",
        required: ["note", "author", "date"],
        properties: {
          note: { bsonType: "string" },
          author: { bsonType: "string" },
          date: { bsonType: "date" },
        },
      },
    },
  },
};
