import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

function getFormToastMessages(actionPath) {
  switch (actionPath) {
    case "/login":
    case "/customer/login":
      return {
        loading: "Signing in…",
        success: "Signed in! Redirecting…",
      };
    case "/customer/register":
      return {
        loading: "Creating your account…",
        success: "Account created! Redirecting…",
      };
    case "/forgot-password":
      return {
        loading: "Sending reset link…",
        success: "If the account exists, check your email.",
      };
    case "/reset-password":
      return {
        loading: "Resetting password…",
        success: "Password reset! Redirecting to login…",
      };
    case "/contact":
      return {
        loading: "Submitting your inquiry…",
        success: "Inquiry submitted successfully.",
      };
    default:
      return {
        loading: "Sending…",
        success: "Done!",
      };
  }
}

export function Form({ children, ...props }) {
  const [notice, set] = useState(null);
  const submittingRef = useRef(false);

  async function submit(e) {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = e.currentTarget;
    const actionPath = new URL(form.action, window.location.origin).pathname;
    const body = new URLSearchParams(new FormData(form));
    const messages = getFormToastMessages(actionPath);

    set({ message: messages.loading });

    const request = (async () => {
      let res;
      try {
        res = await fetch("/api" + actionPath, {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          body,
        });
      } catch {
        throw Error("Unable to reach the server.");
      }
      const text = await res.text();
      let result;
      try {
        result = text ? JSON.parse(text) : {};
      } catch {
        throw Error("The server returned an invalid response.");
      }
      if (!res.ok) {
        throw Error(result.error || `Request failed (${res.status})`);
      }
      return result;
    })();

    toast.promise(request, {
      loading: messages.loading,
      success: (result) => result.message || messages.success,
      error: (error) => error.message || "Request failed. Please try again.",
    });

    try {
      const result = await request;
      if (result.redirect) {
        set({ message: result.message || messages.success });
        window.setTimeout(() => {
          window.location.assign(result.redirect);
        }, 600);
        return;
      }
      form.reset();
      set({ message: result.message || messages.success });
    } catch (error) {
      set({ error: error.message || "Unable to reach the server." });
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <form {...props} onSubmit={submit}>
      {children}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={
            "field full " + (notice.error ? "alert-errors" : "alert-success")
          }
        >
          {notice.error || notice.message}
        </div>
      )}
    </form>
  );
}

export function Hero({ slides, className = "hero home-hero" }) {
  const [index, set] = useState(0);
  const count = slides?.length || 0;

  useEffect(() => {
    if (count <= 1) return;
    const t = window.setInterval(() => set((n) => (n + 1) % count), 6000);
    return () => window.clearInterval(t);
  }, [count]);

  if (!count) return null;
  const s = slides[index % count];
  return (
    <section
      className={className}
      style={
        s.image ? { "--hero-background": `url("${s.image}")` } : undefined
      }
    >
      <div className="container hero-content">
        <div className="hero-copy">
          <h1>{s.title}</h1>
          <p>{s.description}</p>
          <Link href="/contact" className="btn btn-primary">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ServiceGrid({ services, className }) {
  return (
    <div className={className}>
      {services.map((s, i) => (
        <div
          key={s._id}
          className="premium-service-column col-12 col-md-6 col-lg-4"
        >
          <article className="premium-service-card">
            <div className="premium-service-top">
              <div className="premium-service-icon">
                <i className={s.icon || "fa-solid fa-handshake"} aria-hidden="true" />
              </div>
              <span>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            <Link className="text-link" href={"/services/" + s.slug}>
              Learn more →
            </Link>
          </article>
        </div>
      ))}
    </div>
  );
}

export function DocumentsList({ documents, className }) {
  return (
    <div className={className}>
      {documents.map((d) => (
        <article className="form-card" key={d._id}>
          <h2>{d.title}</h2>
          <p>{d.description}</p>
          <a
            className="btn btn-primary"
            href={"/api/documents/" + d._id + "/download"}
          >
            Download
          </a>
        </article>
      ))}
    </div>
  );
}
