import React from "react";
export default function Faqs({ settings }) {
  return (
    <>
      <section className="page-hero page-hero-light">
        <div className="container">
          <span className="section-kicker">Good to know</span>
          <h1>{settings.faq_heading || "Frequently Asked Questions"}</h1>
          <p>Understand debt resolution with straightforward answers.</p>
        </div>
      </section>
      <section className="section faq-page-section">
        <div className="container home-faq-container">
          <div className="faq-item open">
            <button
              type="button"
              aria-expanded="true"
              aria-controls="faq-fallback-0"
            >
              {"What is debt resolution support? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-0">
              Debt resolution support helps you understand possible options for
              eligible debts, subject to creditor decisions and individual
              circumstances.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-1"
            >
              {"How does debt resolution work? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-1">
              The process begins with reviewing obligations and understanding
              whether a negotiated or alternative repayment path may be
              available.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-2"
            >
              {"Can credit card debts be considered? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-2">
              In some circumstances credit card obligations may be reviewed.
              Eligibility and creditor response vary.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-3"
            >
              {"Can personal loans be considered? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-3">
              Personal loans may be considered where the lender and applicable
              terms allow a resolution option.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-4"
            >
              {"How long can debt resolution take? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-4">
              Timelines vary significantly based on account details, creditor
              response and agreed terms.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-5"
            >
              {"Can debt resolution affect my credit score? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-5">
              It may affect credit reporting. Potential consequences should be
              understood before making a decision.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-6"
            >
              {"Are there any service charges? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-6">
              All applicable charges, if any, must be explained before you agree
              to proceed.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-7"
            >
              {"Is my personal information confidential? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-7">
              Personal information should be handled carefully and used only for
              legitimate service purposes.
            </div>
          </div>
          <div className="faq-item ">
            <button
              type="button"
              aria-expanded="false"
              aria-controls="faq-fallback-8"
            >
              {"How can I contact your team? "}
              <i className="fa-solid fa-plus" aria-hidden="true" />
            </button>
            <div className="faq-answer" id="faq-fallback-8">
              Call {settings.phone || "8737959644"} or use the contact form on
              this website.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
