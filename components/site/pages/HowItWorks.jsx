import React from "react";
export default function HowItWorks() {
  return (
    <>
      <section
        className="section process-section"
        aria-labelledby="process-section-title"
      >
        <span
          className="process-decoration process-decoration-one"
          aria-hidden="true"
        />
        <span
          className="process-decoration process-decoration-two"
          aria-hidden="true"
        />
        <div className="container process-container">
          <div className="section-head process-heading">
            <span className="section-kicker">Simple and Clear</span>
            <h2 id="process-section-title">How It Works</h2>
            <p>
              A simple, transparent process to help you understand your
              available options.
            </p>
          </div>
          <div className="process-timeline row g-4">
            <div className="process-timeline-track" aria-hidden="true">
              <span />
            </div>
            <div
              className="process-step-column col-12 col-md-6 col-xl-3"
              data-step="1"
            >
              <article
                className="process-card"
                aria-labelledby="process-step-title-0"
              >
                <div className="process-card-top">
                  <span className="process-number" aria-hidden="true">
                    01
                  </span>
                  <span className="process-step-badge">Step 01</span>
                  <div className="process-icon" aria-hidden="true">
                    <i className="fa-regular fa-message" />
                  </div>
                </div>
                <h3 id="process-step-title-0">Submit Your Inquiry</h3>
                <p>Share your contact details and explain your requirements.</p>
              </article>
            </div>
            <div
              className="process-step-column col-12 col-md-6 col-xl-3"
              data-step="2"
            >
              <article
                className="process-card"
                aria-labelledby="process-step-title-1"
              >
                <div className="process-card-top">
                  <span className="process-number" aria-hidden="true">
                    02
                  </span>
                  <span className="process-step-badge">Step 02</span>
                  <div className="process-icon" aria-hidden="true">
                    <i className="fa-solid fa-phone-volume" />
                  </div>
                </div>
                <h3 id="process-step-title-1">Initial Consultation</h3>
                <p>Our team reviews your inquiry and contacts you.</p>
              </article>
            </div>
            <div
              className="process-step-column col-12 col-md-6 col-xl-3"
              data-step="3"
            >
              <article
                className="process-card"
                aria-labelledby="process-step-title-2"
              >
                <div className="process-card-top">
                  <span className="process-number" aria-hidden="true">
                    03
                  </span>
                  <span className="process-step-badge">Step 03</span>
                  <div className="process-icon" aria-hidden="true">
                    <i className="fa-solid fa-file-circle-check" />
                  </div>
                </div>
                <h3 id="process-step-title-2">Review Available Options</h3>
                <p>
                  We explain possible options, limitations and relevant terms.
                </p>
              </article>
            </div>
            <div
              className="process-step-column col-12 col-md-6 col-xl-3"
              data-step="4"
            >
              <article
                className="process-card"
                aria-labelledby="process-step-title-3"
              >
                <div className="process-card-top">
                  <span className="process-number" aria-hidden="true">
                    04
                  </span>
                  <span className="process-step-badge">Step 04</span>
                  <div className="process-icon" aria-hidden="true">
                    <i className="fa-solid fa-circle-check" />
                  </div>
                </div>
                <h3 id="process-step-title-3">Next Steps</h3>
                <p>
                  You decide how to proceed after understanding the available
                  options.
                </p>
              </article>
            </div>
          </div>
          <div className="process-section-action">
            <a className="btn process-cta" href="/contact">
              {" Get Started Today "}
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
