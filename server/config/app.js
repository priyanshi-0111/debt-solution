export const env = process.env;
export const origin = new URL(env.APP_URL || "http://127.0.0.1:5173").origin;
export const production = env.NODE_ENV === "production";
export const customerEnabled = env.CUSTOMER_LOGIN === "true";
