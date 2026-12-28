import React from "react";
import { ServiceGrid } from "../components";
export default function Services({ services, settings }) {
  return (
    <>
      <section className="page-hero page-hero-light">
        <div className="container">
          <span className="section-kicker">What we help with</span>
          <h1>
            {settings.services_page_title ||
              "Our Services – Your Path Towards Financial Freedom"}
          </h1>
          <p>
            Explore our financial assistance services and understand the options
            available to help manage your debt responsibly.
          </p>
        </div>
      </section>
      <section className="section services-section">
        <div className="container">
          <div className="services-page-intro">
            <p>
              {settings.services_intro ||
                "Every financial situation is different. Learn about each service, then contact our team to discuss your questions."}
            </p>
          </div>
          {services.length ? (
            <ServiceGrid
              className="premium-services-grid row"
              services={services}
            />
          ) : (
            <div className="premium-services-grid row">
              <div className="premium-service-column col-12 col-md-6 col-lg-4">
                <article
                  className="premium-service-card"
                  id="credit-card-debt-assistance"
                  aria-labelledby="service-title-0"
                >
                  <div className="premium-service-top">
                    <div className="premium-service-icon">
                      <i className="fa-solid fa-credit-card" />
                    </div>
                    <span>01</span>
                  </div>
                  <h3 id="service-title-0">Credit Card Debt Assistance</h3>
                  <p>
                    Help customers understand available options for managing
                    outstanding credit card dues.
                  </p>
                  <div className="premium-service-actions">
                    <a
                      className="service-learn-link"
                      href="/services/credit-card-debt-assistance"
                    >
                      {"Learn More "}
                      <i className="fa-solid fa-arrow-right" />
                    </a>
                    <a className="service-consult-link" href="/contact">
                      Get Consultation
                    </a>
                  </div>
                </article>
              </div>
              <div className="premium-service-column col-12 col-md-6 col-lg-4">
                <article
                  className="premium-service-card"
                  id="personal-loan-debt-assistance"
                  aria-labelledby="service-title-1"
                >
                  <div className="premium-service-top">
                    <div className="premium-service-icon">
                      <i className="fa-solid fa-file-invoice-dollar" />
                    </div>
                    <span>02</span>
                  </div>
                  <h3 id="service-title-1">Personal Loan Debt Assistance</h3>
                  <p>
                    Receive guidance if you are facing difficulties managing
                    personal loan repayments.
                  </p>
                  <div className="premium-service-actions">
                    <a
                      className="service-learn-link"
                      href="/services/personal-loan-debt-assistance"
                    >
                      {"Learn More "}
                      <i className="fa-solid fa-arrow-right" />
                    </a>
                    <a className="service-consult-link" href="/contact">
                      Get Consultation
                    </a>
                  </div>
                </article>
              </div>
              <div className="premium-service-column col-12 col-md-6 col-lg-4">
                <article
                  className="premium-service-card"
                  id="debt-resolution-support"
                  aria-labelledby="service-title-2"
                >
                  <div className="premium-service-top">
                    <div className="premium-service-icon">
                      <i className="fa-solid fa-handshake" />
                    </div>
                    <span>03</span>
                  </div>
                  <h3 id="service-title-2">Debt Resolution Support</h3>
                  <p>
                    Understand available debt resolution options and the process
                    involved.
                  </p>
                  <div className="premium-service-actions">
                    <a
                      className="service-learn-link"
                      href="/services/debt-resolution-support"
                    >
                      {"Learn More "}
                      <i className="fa-solid fa-arrow-right" />
                    </a>
                    <a className="service-consult-link" href="/contact">
                      Get Consultation
                    </a>
                  </div>
                </article>
              </div>
              <div className="premium-service-column col-12 col-md-6 col-lg-4">
                <article
                  className="premium-service-card"
                  id="multiple-loan-management"
                  aria-labelledby="service-title-3"
                >
                  <div className="premium-service-top">
                    <div className="premium-service-icon">
                      <i className="fa-solid fa-layer-group" />
                    </div>
                    <span>04</span>
                  </div>
                  <h3 id="service-title-3">Multiple Loan Management</h3>
                  <p>
                    Get guidance for managing several outstanding loans and
                    related obligations.
                  </p>
                  <div className="premium-service-actions">
                    <a
                      className="service-learn-link"
                      href="/services/multiple-loan-management"
                    >
                      {"Learn More "}
                      <i className="fa-solid fa-arrow-right" />
                    </a>
                    <a className="service-consult-link" href="/contact">
                      Get Consultation
                    </a>
                  </div>
                </article>
              </div>
              <div className="premium-service-column col-12 col-md-6 col-lg-4">
                <article
                  className="premium-service-card"
                  id="financial-consultation"
                  aria-labelledby="service-title-4"
                >
                  <div className="premium-service-top">
                    <div className="premium-service-icon">
                      <i className="fa-solid fa-comments-dollar" />
                    </div>
                    <span>05</span>
                  </div>
                  <h3 id="service-title-4">Financial Consultation</h3>
                  <p>
                    Understand your financial situation and the options
                    available to you.
                  </p>
                  <div className="premium-service-actions">
                    <a
                      className="service-learn-link"
                      href="/services/financial-consultation"
                    >
                      {"Learn More "}
                      <i className="fa-solid fa-arrow-right" />
                    </a>
                    <a className="service-consult-link" href="/contact">
                      Get Consultation
                    </a>
                  </div>
                </article>
              </div>
              <div className="premium-service-column col-12 col-md-6 col-lg-4">
                <article
                  className="premium-service-card"
                  id="ongoing-debt-resolution-support"
                  aria-labelledby="service-title-5"
                >
                  <div className="premium-service-top">
                    <div className="premium-service-icon">
                      <i className="fa-solid fa-shield-halved" />
                    </div>
                    <span>06</span>
                  </div>
                  <h3 id="service-title-5">Debt Resolution Support</h3>
                  <p>
                    Receive customer support and guidance throughout the debt
                    resolution process.
                  </p>
                  <div className="premium-service-actions">
                    <a
                      className="service-learn-link"
                      href="/services/debt-resolution-support"
                    >
                      {"Learn More "}
                      <i className="fa-solid fa-arrow-right" />
                    </a>
                    <a className="service-consult-link" href="/contact">
                      Get Consultation
                    </a>
                  </div>
                </article>
              </div>
            </div>
          )}
          <div className="services-cta">
            <div>
              <span className="section-kicker">Start with a conversation</span>
              <h2>Need Help Managing Your Debt?</h2>
              <p>Connect with our team to understand your available options.</p>
              <div className="services-contact">
                <a
                  href={
                    settings.phone ? "tel:" + settings.phone : "tel:8737959644"
                  }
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
              </div>
            </div>
            <a className="btn services-cta-button" href="/contact">
              {"Get Free Consultation "}
              <i className="fa-solid fa-arrow-right" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
