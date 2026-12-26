"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Layout from "../components/site/pages/Layout";
import pages from "../components/site/pages";
import { setup } from "../components/site/setup";
import Admin, { Customer } from "@/components/site/Admin";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Site() {
  const [page, setPage] = useState();
  const [error, setError] = useState(false);
  const [pathname, setPathname] = useState(
    () => (typeof window !== "undefined" ? window.location.pathname : "/"),
  );
  const currentPath = useRef(pathname);

  const loadPage = useCallback(async (path) => {
    try {
      setError(false);
      const apiPath = path === "/" ? "" : path;
      const response = await fetch("/api/pages" + apiPath, {
        cache: "no-store",
      });
      if (response.status === 404) return setError(true);
      if (!response.ok) throw Error("API request failed");
      const result = await response.json();
      if (result.redirect) return window.location.replace(result.redirect);
      setPage(result);
      setPathname(path);
      currentPath.current = path;
      document.title = result.title || "Karza Mukt Solution";
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", result.description || "");
    } catch (reason) {
      console.error(reason);
      setError(true);
    }
  }, []);

  useEffect(() => {
    loadPage(window.location.pathname);
  }, [loadPage]);

  // Listen for Next.js client-side navigation and browser back/forward
  useEffect(() => {
    const handleNavigation = () => {
      const next = window.location.pathname;
      if (next !== currentPath.current) {
        currentPath.current = next;
        setPathname(next);
        loadPage(next);
      }
    };

    window.addEventListener("popstate", handleNavigation);

    // Intercept Next.js router pushState/replaceState so Link clicks
    // trigger a data fetch instead of a full remount with loading state.
    const origPush = history.pushState.bind(history);
    const origReplace = history.replaceState.bind(history);
    history.pushState = (...args) => {
      origPush(...args);
      handleNavigation();
    };
    history.replaceState = (...args) => {
      origReplace(...args);
      handleNavigation();
    };

    return () => {
      window.removeEventListener("popstate", handleNavigation);
      history.pushState = origPush;
      history.replaceState = origReplace;
    };
  }, [loadPage]);

  useEffect(() => {
    if (!page) return;
    const settings = page.items?.find((item) => item.type === "settings") || {};
    setup();
    for (const color of [
      "navy",
      "teal",
      "gold",
      "bg",
      "text",
      "header_color",
      "footer_color",
    ]) {
      if (/^#[a-f0-9]{6}$/i.test(settings[color] || ""))
        document.body.style.setProperty(
          "--" + color.replace("_", "-"),
          settings[color],
        );
    }
    if (settings.teal) document.body.style.setProperty("--blue", settings.teal);
    if (settings.order) document.body.dataset.homeOrder = settings.order;
  }, [page]);

  if (error)
    return (
      <main>
        <h1>Unable to load the site.</h1>
        <Button onClick={() => loadPage(window.location.pathname)}>Try again</Button>
      </main>
    );
  if (!page)
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-accent-foreground  ">
        <div className="flex flex-row items-center justify-center gap-4 bg-[#747272] h-30 w-60 rounded-2xl font-semibold">
          <p className="h-8 w-8 animate-spin border-2 border border-b-[#b2dfff] rounded-full" />
          loading <span className="animate-pulse text-[#b2dfff]">....</span>
        </div>
      </main>
    );

  const { key, items = [], dashboard } = page;
  const settings = items.find((item) => item.type === "settings") || {};
  const list = (type) => items.filter((item) => item.type === type);
  const services = list("services");
  const slides = list("hero-slides");
  const PageComponent = pages[key];
  const heroUrl = /^\/[a-z0-9][a-z0-9/-]*$/i.test(
    settings.hero_button_url || "",
  )
    ? settings.hero_button_url
    : null;
  const service = services.find(
    (item) => pathname === "/services/" + item.slug,
  );

  if (dashboard)
    return (
      <main id="main-content">
        {pathname.startsWith("/admin/") ? (
          <Admin />
        ) : (
          <Customer />
        )}
      </main>
    );
  if (!PageComponent && !service)
    return (
      <main>
        <h1>Page not found</h1>
        <Link href={"/"}>Home</Link>
      </main>
    );

  return (
    <Layout settings={settings} services={services}>
      {service ? (
        <section className="section container prose">
          <h1>{service.title}</h1>
          <p>{service.long_description || service.description}</p>
          <a className="btn btn-primary" href="/contact">
            Contact Us
          </a>
        </section>
      ) : (
        <PageComponent
          settings={settings}
          heroUrl={heroUrl}
          customer={pathname === "/customer/login"}
          services={services}
          slides={slides}
          documents={list("documents")}
        />
      )}
      {pathname === "/" &&
        list("testimonials").map((item) => (
          <blockquote key={item._id} className="testimonial-card">
            {item.description}
            <br />
            <strong>{item.title}</strong>
          </blockquote>
        ))}
    </Layout>
  );
}
