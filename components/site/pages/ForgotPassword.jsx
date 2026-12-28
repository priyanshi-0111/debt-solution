import React from "react";
import { Form } from "../components";
import Link from "next/link";
export default function ForgotPassword({ settings }) {
  return (
    <>
      <section className="auth-page">
        <div className="auth-card">
          <Link
            className="brand auth-brand"
            href="/"
            aria-label={settings.title || undefined}
          >
            <img
              className="brand-mark"
              src={settings.image || "/images/karza-mukt-logo.webp"}
              alt="Karza Mukt Solution"
            />
          </Link>
          <h1>Admin Password Recovery</h1>{" "}
          <Form method="POST" action="/forgot-password" className="form-grid">
            <div className="field full">
              <label htmlFor="forgot-email">Admin Email Address</label>
              <input
                id="forgot-email"
                type="email"
                name="email"
                autoComplete="email"
                defaultValue=""
                required={true}
              />
            </div>
            <div className="field full">
              <button className="btn btn-primary" type="submit">
                Send Admin Reset Link
              </button>
            </div>
          </Form>
        </div>
      </section>
    </>
  );
}
