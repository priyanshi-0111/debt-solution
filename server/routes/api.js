import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import { requireAdmin, requireCustomer } from "../middleware/auth.js";
import * as account from "../controllers/account.js";
import * as auth from "../controllers/auth.js";
import * as inquiry from "../controllers/inquiry.js";
import * as content from "../controllers/content.js";
import * as page from "../controllers/page.js";

const router = Router();
const limit = (limit, windowMs = 60000) =>
  rateLimit({ limit, windowMs, message: { error: "Try again later." } });
const upload = multer({ limits: { fileSize: 10 * 1024 * 1024, files: 1 } });

router.use("/api/customer", requireCustomer);
router.use("/api/admin", requireAdmin);
router.get("/api/customer", account.customer);
router.post(["/api/admin/profile", "/api/customer/profile"], account.profile);
router.get("/api/admin", account.dashboard);
router.post("/api/admin/customers/:id", account.toggleCustomer);
router.post(["/api/login", "/api/customer/login"], limit(5), auth.login);
router.post("/api/logout", auth.logout);
router.post("/api/forgot-password", limit(3), auth.forgotPassword);
router.post("/api/reset-password", limit(5), auth.resetPassword);
router.post("/api/contact", limit(10), inquiry.contact);
router.post("/api/admin/inquiries/:id", inquiry.update);
router.delete("/api/admin/inquiries/:id", inquiry.remove);
router.post("/api/admin/content", upload.single("file"), content.save);
router.delete("/api/admin/content/:id", content.remove);
router.get(
  [
    "/api/documents/:id/download",
    "/api/admin/documents/:id/download",
    "/api/media/:id",
  ],
  content.download);
router.get("/api/pages/{*path}", page.show);

export default router;
