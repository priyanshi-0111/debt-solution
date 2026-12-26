import React from "react";
import { Form } from "../components";
export default function ResetPasswordToken() {
  return (
    <>
      <section className="auth-page">
        <div className="auth-card">
          <h1>Reset Admin Password</h1>
          <Form method="POST" action="/reset-password" className="form-grid">
            <input
              type="hidden"
              name="token"
              defaultValue={location.pathname.split("/").pop()}
            />
            <div className="field full">
              <label>Admin Email Address</label>
              <input
                type="email"
                name="email"
                defaultValue=""
                required={true}
              />
            </div>
            <div className="field full">
              <label>New Password</label>
              <input type="password" name="password" required={true} />
            </div>
            <div className="field full">
              <label>Confirm Password</label>
              <input
                type="password"
                name="password_confirmation"
                required={true}
              />
            </div>
            <div className="field full">
              <button className="btn btn-primary">Reset Admin Password</button>
            </div>
          </Form>
        </div>
      </section>
    </>
  );
}
