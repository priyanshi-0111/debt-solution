import React, { useState } from "react";
import Link from "next/link";
import { Form } from "../components";

export default function Register({ settings }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="auth-page">
      <div className="auth-card">
        <Link
          className="brand auth-brand"
          href="/"
          aria-label={settings.title || "Karza Mukt Solution"}
        >
          <img
            className="brand-mark"
            src={settings.image || "/images/karza-mukt-logo.webp"}
            alt="Karza Mukt Solution"
          />
        </Link>
        <h1>Create Customer Account</h1>
        <Form
          method="POST"
          action="/customer/register"
          className="form-grid"
        >
          <div className="field full">
            <label htmlFor="register-name">Full Name</label>
            <input
              id="register-name"
              type="text"
              name="name"
              autoComplete="name"
              maxLength={100}
              required={true}
            />
          </div>
          <div className="field full">
            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              maxLength={254}
              required={true}
            />
          </div>
          <div className="field full">
            <label htmlFor="register-phone">Mobile Number (optional)</label>
            <input
              id="register-phone"
              type="tel"
              name="phone"
              autoComplete="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              placeholder="10-digit mobile number"
            />
          </div>
          <div className="field full">
            <label htmlFor="register-password">Password</label>
            <div className="password-field-control">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required={true}
              />
              <button
                className="password-visibility-toggle"
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-controls="register-password"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <i
                  className={
                    showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"
                  }
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
          <div className="field full">
            <label htmlFor="register-password-confirmation">
              Confirm Password
            </label>
            <input
              id="register-password-confirmation"
              type={showPassword ? "text" : "password"}
              name="password_confirmation"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required={true}
            />
          </div>
          <div className="field full">
            <label>
              <input type="checkbox" name="remember" value="on" />
              {" Remember Me"}
            </label>
          </div>
          <div
            className="field full"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <button className="btn btn-primary" type="submit">
              Create Account
            </button>
            <Link className="text-link" href="/customer/login">
              Already have an account? Sign in
            </Link>
          </div>
        </Form>
      </div>
    </section>
  );
}
