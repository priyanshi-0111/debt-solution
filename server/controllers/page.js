import routes from "../routes.js";
import { customerEnabled } from "../config/app.js";
import { pageView } from "../views/page.js";

export async function show(req, res) {
  const { content } = req.app.locals.models;
  const path = req.path.slice("/api/pages".length);
  if (path.startsWith("/admin/") && req.user?.role !== "admin")
    return res.json({ redirect: "/login" });
  if (path.startsWith("/customer/")) {
    if (!customerEnabled) return res.sendStatus(404);
    if (
      path !== "/customer/login" &&
      (req.user?.role !== "customer" || req.user.id == null)
    )
      return res.json({ redirect: "/customer/login" });
    if (path === "/customer/inquiries/create")
      return res.json({ redirect: "/contact" });
  }
  const dashboard =
    path.startsWith("/admin/") ||
    (path.startsWith("/customer/") && path !== "/customer/login");
  const key =
    path === "/customer/login"
      ? "login"
      : path.startsWith("/reset-password/")
        ? "reset-password_token"
        : path
            .slice(1)
            .replaceAll("/", "_")
            .replace("debt-settlement-guidance", "debt-resolution-support") ||
          "home";
  const items = await content
    .find({ active: true })
    .sort({ display_order: 1 })
    .toArray();
  const services = items.filter((i) => i.type === "services");
  const service = services.find((i) => path === "/services/" + i.slug);

  if (!Object.hasOwn(routes, key) && !service && !dashboard)
    return res.sendStatus(404);
  res.json(pageView({ path, key, dashboard, items, service }));
}
