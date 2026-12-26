import user from "./User.js";
import inquiry from "./Inquiry.js";
import content from "./Content.js";
import submission from "./Submission.js";

async function model(db, name, schema) {
  const validator = { $jsonSchema: schema };
  const existing = await db.listCollections({ name }).next();
  if (!existing) {
    try {
      return await db.createCollection(name, { validator });
    } catch (error) {
      if (error.code !== 48) throw error;
      return model(db, name, schema);
    }
  }
  // Preserve existing custom validators and allow legacy records to be edited.
  if (!Object.keys(existing.options.validator ?? {}).length) {
    await db.command({ collMod: name, validator, validationLevel: "moderate" });
  }
  return db.collection(name);
}

export async function userModel(db) {
  const users = await model(db, "users", user);
  await users.createIndex({ email: 1 }, { unique: true });
  return users;
}

export async function initModels(db) {
  return {
    users: await userModel(db),
    inquiries: await model(db, "contact_inquiries", inquiry),
    content: await model(db, "content", content),
    submissions: await model(db, "submissions", submission),
  };
}
