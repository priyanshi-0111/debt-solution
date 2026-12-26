export default {
  bsonType: "object",
  required: ["_id", "until"],
  properties: {
    _id: { bsonType: "string" },
    until: { bsonType: "number" },
  },
};
