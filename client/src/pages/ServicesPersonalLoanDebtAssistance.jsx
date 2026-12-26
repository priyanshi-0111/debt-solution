import React from "react";
export default function ServicesPersonalLoanDebtAssistance({ settings }) {
  return (
    <>
      <section className="page-hero page-hero-light service-detail-hero">
        <div className="container">
          <span className="section-kicker">Our services</span>
          <div className="service-detail-icon">
            <i className="fa-solid fa-file-invoice-dollar" aria-hidden="true" />
          </div>
          <h1>Personal Loan Debt Assistance</h1>
          <p>
            Receive guidance if you are facing difficulties managing personal
            loan repayments.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="container service-detail-grid">
          <div className="prose">
            <span className="section-kicker">Service Overview</span>
            <h2>How We Can Help</h2>
            <p>
              Review your personal loan circumstances and learn about possible
              assistance paths, applicable terms and considerations that may
              affect your available options.
            </p>
            <p>
              Every financial situation is individual. We explain available
              paths, possible consequences and applicable terms so you can make
              an informed decision.
            </p>
            <div className="service-detail-actions">
              <a className="btn btn-primary" href="/contact">
                Get Consultation
              </a>
              <a className="btn btn-outline" href="/services">
                View All Services
              </a>
            </div>
          </div>
          <aside className="service-detail-aside">
            <h3>Need Help?</h3>
            <p>Connect with our team to understand your available options.</p>
            <a
              href={settings.phone ? "tel:" + settings.phone : "tel:8737959644"}
            >
              {settings.phone || " 8737959644"}
            </a>
            <a
              href={
                settings.email
                  ? "mailto:" + settings.email
                  : "mailto:rahul.debtresolution@gmail.com"
              }
            >
              {settings.email || " rahul.debtresolution@gmail.com"}
            </a>
            <a className="btn btn-primary" href="/contact">
              Get Free Consultation
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
