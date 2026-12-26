export const types = ["services", "hero-slides", "testimonials", "documents", "settings"];

export default {
  bsonType: "object",
  required: ["type", "title", "description", "active", "display_order"],
  properties: {
    type: { enum: types },
    title: { bsonType: "string", minLength: 1 },
    description: { bsonType: "string", maxLength: 6000 },
    active: { bsonType: "bool" },
    display_order: { bsonType: "number" },
    slug: { bsonType: "string", pattern: "^[a-z0-9-]+$" },
    file: { bsonType: "string" },
    filename: { bsonType: "string" },
  },
};
