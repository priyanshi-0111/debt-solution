export default {
  bsonType: "object",
  required: ["name", "email", "password", "role", "status"],
  properties: {
    name: { bsonType: "string", minLength: 1 },
    email: { bsonType: "string", pattern: "^[^@ ]+@[^@ ]+[.][^@ ]+$" },
    password: { bsonType: "string", minLength: 1 },
    role: { enum: ["admin", "customer"] },
    status: { enum: [true, false, 0, 1] },
    phone: { bsonType: "string" },
    version: { bsonType: "number", minimum: 0 },
    reset: { bsonType: "string" },
    expires: { bsonType: "number" },
  },
};
