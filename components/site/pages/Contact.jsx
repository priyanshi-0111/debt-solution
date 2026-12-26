import React from "react";
import { Form } from "../components";
import Link from "next/link";
export default function Contact({ settings }) {
  return (
    <>
      <section className="page-hero page-hero-light">
        <div className="container">
          <span className="section-kicker">We are here to listen</span>
          <h1>Contact Us</h1>
          <p>
            Start a conversation about your financial situation and the options
            you would like to understand.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container contact-grid">
          <aside className="contact-card">
            <span className="section-kicker">Get in touch</span>
            <h2>Karza Mukt Solution</h2>
            <p>
              Connect with our team to ask questions or learn about the inquiry
              process.
            </p>
            <p>
              <i className="fa-solid fa-phone" aria-hidden="true" />{" "}
              <Link
                href={
                  settings.phone ? "tel:" + settings.phone : "tel:8737959644"
                }
              >
                {settings.phone || "8737959644"}
              </Link>
            </p>
            <p>
              <i className="fa-solid fa-envelope" aria-hidden="true" />{" "}
              <a
                href={
                  settings.email
                    ? "mailto:" + settings.email
                    : "mailto:rahul.debtresolution@gmail.com"
                }
              >
                {settings.email || "rahul.debtresolution@gmail.com"}
              </a>
            </p>
            <p>
              <i className="fa-solid fa-clock" aria-hidden="true" />
              {" 24 Hours / 6 Days"}
            </p>
          </aside>
          <div className="form-card">
            <Form method="POST" action="/contact" className="form-grid">
              {" "}
              <div className="field">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  defaultValue=""
                  required={true}
                />
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  defaultValue=""
                  required={true}
                />
              </div>
              <div className="field">
                <label htmlFor="contact-phone">Mobile Number</label>
                <input
                  id="contact-phone"
                  name="phone"
                  autoComplete="tel"
                  inputMode="numeric"
                  defaultValue=""
                  pattern="[0-9]{10}"
                  required={true}
                />
              </div>
              <div className="field">
                <label htmlFor="contact-loan-type">Loan Type</label>
                <select id="contact-loan-type" name="loan_type" required={true}>
                  <option value="">Select loan type</option>
                  <option>Credit Card</option>
                  <option>Personal Loan</option>
                  <option>Multiple Loans</option>
                  <option>Business Loan</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="field full">
                <label htmlFor="contact-outstanding">
                  Approximate Outstanding Amount (₹)
                </label>
                <input
                  id="contact-outstanding"
                  type="number"
                  min="0"
                  name="outstanding_amount"
                  defaultValue=""
                  required={true}
                />
              </div>
              <div className="field full">
                <label htmlFor="contact-message">Message</label>
                <textarea id="contact-message" name="message" required={true} />
              </div>
              <div className="field full">
                <label className="contact-consent-label">
                  <input
                    className="contact-consent-checkbox"
                    type="checkbox"
                    name="consent"
                    defaultValue="1"
                    required={true}
                  />{" "}
                  <span>
                    I consent to the use of these details to respond to my
                    inquiry.
                  </span>
                </label>
              </div>
              <div className="field full">
                <button className="btn btn-primary" type="submit">
                  Submit Inquiry
                </button>
              </div>
            </Form>
          </div>
        </div>
      </section>
    </>
  );
}
