import React, { useEffect, useState } from "react";
export function Form({ children, ...props }) {
  const [notice, set] = useState(null);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    set({ message: "Sending…" });
    try {
      const res = await fetch("/api" + new URL(form.action).pathname, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        body: new URLSearchParams(new FormData(form)),
      });
      const text = await res.text();
      let result;
      try {
        result = text ? JSON.parse(text) : {};
      } catch {
        result = { error: "The server returned an invalid response." };
      }
      if (result.redirect) return location.assign(result.redirect);
      if (res.ok) form.reset();
      set(
        res.ok
          ? result
          : { error: result.error || `Request failed (${res.status})` },
      );
    } catch {
      set({ error: "Unable to reach the server." });
    }
  }
  return (
    <form {...props} onSubmit={submit}>
      {children}
      {notice && (
        <div
          role="status"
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
export function Hero({ slides }) {
  const [index, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((n) => (n + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);
  const s = slides[index];
  return (
    <section
      className="hero home-hero"
      style={{ "--hero-background": "url(" + s.image + ")" }}
    >
      <div className="container hero-content">
        <div className="hero-copy">
          <h1>{s.title}</h1>
          <p>{s.description}</p>
          <a href="/contact" className="btn btn-primary">
            Contact Us
          </a>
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
                <i className={s.icon} />
              </div>
              <span>{i + 1}</span>
            </div>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            <a className="text-link" href={"/services/" + s.slug}>
              Learn more →
            </a>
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
