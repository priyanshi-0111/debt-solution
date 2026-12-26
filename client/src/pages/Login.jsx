import React from "react";
import { Form } from "../components";
export default function Login({ customer, settings }) {
  return (
    <>
      <section className="auth-page">
        <div className="auth-card">
          <a
            className="brand auth-brand"
            href="/"
            aria-label={settings.title || undefined}
          >
            <img
              className="brand-mark"
              src={settings.image || "/images/karza-mukt-logo.webp"}
              alt="Karza Mukt Solution"
            />
          </a>
          <h1>{customer ? "Customer Login" : "Admin Login"}</h1>
          <Form
            method="POST"
            action={customer ? "/customer/login" : "/login"}
            className="form-grid"
          >
            <div className="field full">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                defaultValue=""
                required={true}
              />
            </div>
            <div className="field full">
              <label htmlFor="login-password">Password</label>
              <div className="password-field-control">
                <input
                  type="password"
                  name="password"
                  id="login-password"
                  required={true}
                />
                <button
                  className="password-visibility-toggle"
                  type="button"
                  aria-label="Show password"
                  aria-controls="login-password"
                  aria-pressed="false"
                >
                  <i className="fa-solid fa-eye" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="field full">
              <label>
                <input type="checkbox" name="remember" defaultValue="1" />
                {" Remember Me"}
              </label>
            </div>
            <div
              className="field full"
              style={{ display: "flex", justifyContent: "center" }}
            >
              <button className="btn btn-primary" type="submit">
                {customer ? "Customer Login" : "Admin Login"}
              </button>
            </div>
          </Form>
        </div>
      </section>
    </>
  );
}
