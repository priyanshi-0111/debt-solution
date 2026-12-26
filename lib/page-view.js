import routes from "./site-routes.js";

export function pageView({ path, key, dashboard, items, service }) {
  const settings = items.find((i) => i.type === "settings") || {};
  const title =
    path === "/customer/login"
      ? "Customer Login"
      : service?.title ||
        settings[key + "_seo_title"] ||
        routes[key]?.title ||
        "Karza Mukt Solution";
  const description =
    service?.description ||
    settings[key + "_meta_description"] ||
    routes[key]?.description ||
    "";
  return {
    title,
    description,
    key,
    dashboard,
    items: items.map(({ file, filename, ...item }) => ({
      ...item,
      image: file ? "/api/media/" + item._id : null,
    })),
  };
}
