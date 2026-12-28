import React from "react";
import { usePathname } from "next/navigation";
import { Form } from "../components";
export default function ResetPasswordToken() {
  const pathname = usePathname() || "";
  const token = pathname.split("/").filter(Boolean).pop() || "";
  return (
    <>
      <section className="auth-page">
        <div className="auth-card">
          <h1>Reset Admin Password</h1>
          <Form method="POST" action="/reset-password" className="form-grid">
            <input type="hidden" name="token" value={token} readOnly />
            <div className="field full">
              <label htmlFor="reset-email">Admin Email Address</label>
              <input
                id="reset-email"
                type="email"
                name="email"
                autoComplete="email"
                defaultValue=""
                required={true}
              />
            </div>
            <div className="field full">
              <label htmlFor="reset-password">New Password</label>
              <input
                id="reset-password"
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required={true}
              />
            </div>
            <div className="field full">
              <label htmlFor="reset-password-confirm">Confirm Password</label>
              <input
                id="reset-password-confirm"
                type="password"
                name="password_confirmation"
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required={true}
              />
            </div>
            <div className="field full">
              <button className="btn btn-primary" type="submit">
                Reset Admin Password
              </button>
            </div>
          </Form>
        </div>
      </section>
    </>
  );
}
