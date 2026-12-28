"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Layout from "../components/site/pages/Layout";
import pages from "../components/site/pages";
import { setup } from "../components/site/setup";
import Admin, { Customer } from "@/components/site/Admin";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";

const COLOR_VARS = [
  "navy",
  "teal",
  "gold",
  "bg",
  "text",
  "header_color",
  "footer_color",
];

export default function Site() {
  const [page, setPage] = useState();
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [pathname, setPathname] = useState(
    () => (typeof window !== "undefined" ? window.location.pathname : "/"),
  );
  const currentPath = useRef(pathname);
  const requestIdRef = useRef(0);
  const abortRef = useRef(null);

  const loadPage = useCallback(async (path, background = false) => {
    const requestId = ++requestIdRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const navigationTimer = background
      ? window.setTimeout(() => setIsNavigating(true), 180)
      : null;
    try {
      setError(false);
      setNotFound(false);
      const apiPath = path === "/" ? "" : path;
      const response = await fetch("/api/pages" + apiPath, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (requestId !== requestIdRef.current) return;
      if (response.status === 404) {
        setPathname(path);
        currentPath.current = path;
        setNotFound(true);
        return;
      }
      if (!response.ok) throw Error("API request failed");
      const result = await response.json();
      if (requestId !== requestIdRef.current) return;
      if (result.redirect) return window.location.replace(result.redirect);
      setPage(result);
      setPathname(path);
      currentPath.current = path;
      document.title = result.title || "Karza Mukt Solution";
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", result.description || "");
      if (background && !window.location.hash) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    } catch (reason) {
      if (reason?.name === "AbortError") return;
      if (requestId !== requestIdRef.current) return;
      console.error(reason);
      setError(true);
      toast.error("Unable to load page. Please check your connection and try again.");
    } finally {
      if (navigationTimer !== null) window.clearTimeout(navigationTimer);
      if (background && requestId === requestIdRef.current) {
        setIsNavigating(false);
      }
    }
  }, []);

  useEffect(() => {
    loadPage(window.location.pathname);
    return () => abortRef.current?.abort();
  }, [loadPage]);

  // Listen for Next.js client-side navigation and browser back/forward
  useEffect(() => {
    const timers = new Set();
    const handleNavigation = () => {
      const next = window.location.pathname;
      if (next !== currentPath.current) {
        currentPath.current = next;
        loadPage(next, true);
      }
    };

    // Next.js may call history methods from an insertion effect. Deferring our
    // stateful fetch handler keeps React updates out of that effect phase.
    const scheduleNavigation = () => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        handleNavigation();
      }, 0);
      timers.add(timer);
    };

    window.addEventListener("popstate", scheduleNavigation);

    // Intercept Next.js router pushState/replaceState so Link clicks
    // trigger a data fetch instead of a full remount with loading state.
    const origPush = history.pushState.bind(history);
    const origReplace = history.replaceState.bind(history);
    history.pushState = (...args) => {
      origPush(...args);
      scheduleNavigation();
    };
    history.replaceState = (...args) => {
      origReplace(...args);
      scheduleNavigation();
    };

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      window.removeEventListener("popstate", scheduleNavigation);
      history.pushState = origPush;
      history.replaceState = origReplace;
    };
  }, [loadPage]);

  useEffect(() => {
    if (!page) return;
    const settings = page.items?.find((item) => item.type === "settings") || {};
    const cleanup = setup();
    for (const color of COLOR_VARS) {
      const cssVar = "--" + color.replace("_", "-");
      if (/^#[a-f0-9]{6}$/i.test(settings[color] || "")) {
        document.body.style.setProperty(cssVar, settings[color]);
      } else {
        document.body.style.removeProperty(cssVar);
      }
    }
    if (/^#[a-f0-9]{6}$/i.test(settings.teal || "")) {
      document.body.style.setProperty("--blue", settings.teal);
    } else {
      document.body.style.removeProperty("--blue");
    }
    return cleanup;
  }, [page]);

  if (notFound)
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p>The page you are looking for does not exist or has been moved.</p>
        <Link href="/" className="btn btn-primary">
          Back to Home
        </Link>
      </main>
    );

  if (error)
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center gap-3 bg-[#102a43] p-6 text-white">
        <h1 className="font-semibold text-white">Unable to load the site.</h1>
        <Button
          className="text-white"
          onClick={() => loadPage(window.location.pathname)}
        >
          Try again
        </Button>
      </main>
    );

  if (!page)
    return (
      <main className="site-loader" role="status" aria-live="polite">
        <div className="site-loader__content">
          <img src="/images/karza-mukt-logo.webp" alt="Karza Mukt Solution" />
          <span className="site-loader__spinner" aria-hidden="true" />
          <p>Preparing your experience</p>
        </div>
      </main>
    );

  const { key, items = [], dashboard } = page;
  const settings = items.find((item) => item.type === "settings") || {};
  const list = (type) => items.filter((item) => item.type === type);
  const services = list("services");
  const slides = list("hero-slides");
  const testimonials = list("testimonials");
  const PageComponent = pages[key];
  const heroUrl = /^\/(?:[a-z0-9][a-z0-9/-]*)?$/i.test(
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
        {pathname.startsWith("/admin/") ? <Admin /> : <Customer />}
      </main>
    );
  if (!PageComponent && !service)
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <Link href="/" className="btn btn-primary">
          Home
        </Link>
      </main>
    );

  return (
    <>
      {isNavigating && (
        <div
          className="site-navigation-loader"
          role="status"
          aria-label="Loading page"
        >
          <span />
        </div>
      )}
      <Layout settings={settings} services={services}>
        {service ? (
          <section className="section container prose">
            <h1>{service.title}</h1>
            <p>{service.long_description || service.description}</p>
            <Link className="btn btn-primary" href="/contact">
              Contact Us
            </Link>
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
        {pathname === "/" && testimonials.length > 0 && (
          <section className="section section-soft">
            <div className="container grid gap-6">
              {testimonials.map((item) => (
                <blockquote key={item._id} className="testimonial-card">
                  <p>{item.description}</p>
                  <strong>{item.title}</strong>
                </blockquote>
              ))}
            </div>
          </section>
        )}
      </Layout>
    </>
  );
}
