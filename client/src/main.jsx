import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import Layout from "./pages/Layout";
import pages from "./pages";
import { setup } from "./setup";
import Admin, { Customer } from "./Admin";

const root = createRoot(document.getElementById("root"));
async function loadPage() {
  try {
    const response = await fetch("/api/pages" + location.pathname);
    if (response.status === 404) {
      root.render(
        <main>
          <h1>Page not found</h1>
          <a href="/">Home</a>
        </main>,
      );
      return;
    }
    if (!response.ok) throw Error("API request failed");
    const page = await response.json();
    if (page.redirect) return location.replace(page.redirect);
    document.title = page.title;
    document.querySelector('meta[name="description"]').content =
      page.description;
    renderSite(page);
  } catch (error) {
    console.error(error);
    root.render(
      <main>
        <p>Unable to load the site.</p>
        <button onClick={loadPage}>Try again</button>
      </main>,
    );
  }
}
loadPage();
function renderSite({ key, items, dashboard }) {
  const settings = items.find((i) => i.type === "settings") || {};
  const body = document.body;
  for (const color of [
    "navy",
    "teal",
    "gold",
    "bg",
    "text",
    "header_color",
    "footer_color",
  ]) {
    const value = settings[color];
    if (/^#[a-f0-9]{6}$/i.test(value))
      body.style.setProperty("--" + color.replace("_", "-"), value);
  }
  if (settings.teal) body.style.setProperty("--blue", settings.teal);
  if (settings.order) body.dataset.homeOrder = settings.order;
  if (/^[a-z ,_-]{1,80}$/i.test(settings.font_family || ""))
    body.style.setProperty("--site-font-family", settings.font_family);
  if (/^\d{1,2}$/.test(settings.border_radius))
    body.style.setProperty("--site-radius", settings.border_radius + "px");
  const heroUrl = /^\/[a-z0-9][a-z0-9/-]*$/i.test(settings.hero_button_url)
    ? settings.hero_button_url
    : null;
  const Page = pages[key];
  const list = (type) => items.filter((i) => i.type === type);
  const services = list("services"),
    slides = list("hero-slides");
  function Public() {
    const detail = services.find(
      (s) => location.pathname === "/services/" + s.slug,
    );
    if (detail)
      return (
        <section className="section container prose">
          <h1>{detail.title}</h1>
          <p>{detail.long_description || detail.description}</p>
          <a className="btn btn-primary" href="/contact">
            Contact Us
          </a>
        </section>
      );
    return (
      <>
        <Page
          settings={settings}
          heroUrl={heroUrl}
          customer={location.pathname === "/customer/login"}
          services={services}
          slides={slides}
          documents={list("documents")}
        />
        {location.pathname === "/" &&
          list("testimonials").map((t) => (
            <blockquote key={t._id} className="testimonial-card">
              {t.description}
              <br />
              <strong>{t.title}</strong>
            </blockquote>
          ))}
      </>
    );
  }
  function App() {
    useEffect(() => {
      setup();
      if (location.hash)
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }, []);

    if (dashboard)
      return (
        <main id="main-content">
          {location.pathname.startsWith("/admin/") ? <Admin /> : <Customer />}
        </main>
      );
    return (
      <Layout settings={settings} services={services}>
        <Public />
      </Layout>
    );
  }
  root.render(<App />);
}
