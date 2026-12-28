import React from "react";
import { Hero, ServiceGrid } from "../components";
import Link from "next/link";
export default function Home({
  slides,
  services,
  settings,
  heroUrl,
}) {
  const orderList = (settings.order || "trust,about,services")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  const orderedKeys = [
    ...orderList,
    "trust",
    "about",
    "services",
  ].filter(
    (name, index, arr) =>
      arr.indexOf(name) === index &&
      ["trust", "about", "services"].includes(name),
  );

  const trustSection = !settings.hide_trust ? (
    <section
      key="trust"
      className="section section-soft home-trust-section"
      aria-labelledby="trust-heading"
      data-home-section="trust"
    >
            <div className="container">
              <div className="section-head">
                <span className="section-kicker">A considered approach</span>
                <h2 id="trust-heading">Clear support for informed decisions</h2>
                <p>
                  {
                    " Get straightforward information about the process, possible options and important limitations before deciding what to do next. "
                  }
                </p>
              </div>
              <div className="trust-grid">
                <article className="trust-item">
                  <i className="fa-solid fa-user-check" aria-hidden="true" />
                  <h3>Individual review</h3>
                  <p>
                    Start with a conversation about your circumstances and
                    priorities.
                  </p>
                </article>
                <article className="trust-item">
                  <i className="fa-solid fa-comments" aria-hidden="true" />
                  <h3>Transparent communication</h3>
                  <p>
                    Understand possible paths, limitations and applicable terms.
                  </p>
                </article>
                <article className="trust-item">
                  <i className="fa-solid fa-compass" aria-hidden="true" />
                  <h3>Informed choices</h3>
                  <p>
                    Take time to understand your options before making a
                    decision.
                  </p>
                </article>
                <article className="trust-item">
                  <i className="fa-solid fa-headset" aria-hidden="true" />
                  <h3>Guidance throughout</h3>
                  <p>
                    Get support with questions as you consider your next steps.
                  </p>
                </article>
              </div>
            </div>
          </section>
  ) : null;

  const aboutSection = !settings.hide_about ? (
          <section
            key="about"
            className="section home-intro-section"
            aria-labelledby="intro-heading"
            data-home-section="about"
            style={{
              "--intro-background":
                "url('/images/hero/Modern Finance Desk with Growth Charts.png')",
            }}
          >
            <div className="container content-grid home-intro-grid">
              <div className="home-intro-visual">
                <img
                  src="/assets/images/financial-guidance-illustration.svg"
                  alt=""
                  loading="lazy"
                />
                <span className="intro-visual-caption">
                  <i className="fa-solid fa-circle-check" aria-hidden="true" />
                  {" Clarity before decisions "}
                </span>
              </div>
              <div className="prose home-intro-copy">
                <span className="section-kicker">
                  Guidance that starts with listening
                </span>
                <h2 id="intro-heading">
                  {settings.about_heading ||
                    "A clearer way to understand your options"}
                </h2>
                <p>
                  {settings.about_description ||
                    "Debt resolution involves reviewing outstanding obligations and understanding whether a negotiated or alternative repayment path may be available. We explain the process, possible limitations and relevant terms so you can consider your options based on your own financial circumstances."}
                </p>
                <div className="home-intro-actions">
                  <a className="btn btn-primary" href="/about">
                    {" About Karza Mukt "}
                    <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </a>
                  <a className="text-link" href="/how-it-works">
                    See how it works
                  </a>
                </div>
              </div>
            </div>
          </section>
  ) : null;

  const servicesSection = !settings.hide_services ? (
          <section
            key="services"
            className="section section-soft services-section home-services-section"
            id="services"
            aria-labelledby="services-heading"
            data-home-section="services"
            style={{
              "--services-background":
                "url('/images/hero/Blue Financial Services Growth Banner.png')",
            }}
          >
            <div className="container">
              <div className="section-head services-heading">
                <span className="section-kicker">What we help with</span>
                <h2 id="services-heading">
                  {settings.services_heading ||
                    "Our Services – Your Path Towards Financial Freedom"}
                </h2>
                <p>
                  {settings.services_description ||
                    "Explore our financial assistance services and understand the options available to help manage your debt responsibly."}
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
                    <article className="premium-service-card">
                      <div className="premium-service-top">
                        <div className="premium-service-icon">
                          <i
                            className="fa-solid fa-credit-card"
                            aria-hidden="true"
                          />
                        </div>
                        <span>01</span>
                      </div>
                      <h3>Credit Card Debt Assistance</h3>
                      <p>
                        Help customers understand available options for managing
                        outstanding credit card dues.
                      </p>
                      <div className="premium-service-actions">
                        <a
                          className="service-learn-link"
                          href="/services/credit-card-debt-assistance"
                        >
                          {" Learn More "}
                          <i
                            className="fa-solid fa-arrow-right"
                            aria-hidden="true"
                          />
                        </a>
                        <a className="service-consult-link" href="/contact">
                          {" Get Consultation "}
                        </a>
                      </div>
                    </article>
                  </div>
                  <div className="premium-service-column col-12 col-md-6 col-lg-4">
                    <article className="premium-service-card">
                      <div className="premium-service-top">
                        <div className="premium-service-icon">
                          <i
                            className="fa-solid fa-file-invoice-dollar"
                            aria-hidden="true"
                          />
                        </div>
                        <span>02</span>
                      </div>
                      <h3>Personal Loan Debt Assistance</h3>
                      <p>
                        Receive guidance if you are facing difficulties managing
                        personal loan repayments.
                      </p>
                      <div className="premium-service-actions">
                        <a
                          className="service-learn-link"
                          href="/services/personal-loan-debt-assistance"
                        >
                          {" Learn More "}
                          <i
                            className="fa-solid fa-arrow-right"
                            aria-hidden="true"
                          />
                        </a>
                        <Link className="service-consult-link" href="/contact">
                          {" Get Consultation "}
                        </Link>
                      </div>
                    </article>
                  </div>
                  <div className="premium-service-column col-12 col-md-6 col-lg-4">
                    <article className="premium-service-card">
                      <div className="premium-service-top">
                        <div className="premium-service-icon">
                          <i
                            className="fa-solid fa-handshake"
                            aria-hidden="true"
                          />
                        </div>
                        <span>03</span>
                      </div>
                      <h3>Debt Resolution Support</h3>
                      <p>
                        Understand available debt resolution options and the
                        process involved.
                      </p>
                      <div className="premium-service-actions">
                        <a
                          className="service-learn-link"
                          href="/services/debt-resolution-support"
                        >
                          {" Learn More "}
                          <i
                            className="fa-solid fa-arrow-right"
                            aria-hidden="true"
                          />
                        </a>
                        <a className="service-consult-link" href="/contact">
                          {" Get Consultation "}
                        </a>
                      </div>
                    </article>
                  </div>
                  <div className="premium-service-column col-12 col-md-6 col-lg-4">
                    <article className="premium-service-card">
                      <div className="premium-service-top">
                        <div className="premium-service-icon">
                          <i
                            className="fa-solid fa-layer-group"
                            aria-hidden="true"
                          />
                        </div>
                        <span>04</span>
                      </div>
                      <h3>Multiple Loan Management</h3>
                      <p>
                        Get guidance for managing several outstanding loans and
                        related obligations.
                      </p>
                      <div className="premium-service-actions">
                        <a
                          className="service-learn-link"
                          href="/services/multiple-loan-management"
                        >
                          {" Learn More "}
                          <i
                            className="fa-solid fa-arrow-right"
                            aria-hidden="true"
                          />
                        </a>
                        <a className="service-consult-link" href="/contact">
                          {" Get Consultation "}
                        </a>
                      </div>
                    </article>
                  </div>
                  <div className="premium-service-column col-12 col-md-6 col-lg-4">
                    <article className="premium-service-card">
                      <div className="premium-service-top">
                        <div className="premium-service-icon">
                          <i
                            className="fa-solid fa-comments-dollar"
                            aria-hidden="true"
                          />
                        </div>
                        <span>05</span>
                      </div>
                      <h3>Financial Consultation</h3>
                      <p>
                        Understand your financial situation and the options
                        available to you.
                      </p>
                      <div className="premium-service-actions">
                        <a
                          className="service-learn-link"
                          href="/services/financial-consultation"
                        >
                          {" Learn More "}
                          <i
                            className="fa-solid fa-arrow-right"
                            aria-hidden="true"
                          />
                        </a>
                        <a className="service-consult-link" href="/contact">
                          {" Get Consultation "}
                        </a>
                      </div>
                    </article>
                  </div>
                  <div className="premium-service-column col-12 col-md-6 col-lg-4">
                    <article className="premium-service-card">
                      <div className="premium-service-top">
                        <div className="premium-service-icon">
                          <i
                            className="fa-solid fa-shield-halved"
                            aria-hidden="true"
                          />
                        </div>
                        <span>06</span>
                      </div>
                      <h3>Debt Resolution Support</h3>
                      <p>
                        Receive customer support and guidance throughout the
                        debt resolution process.
                      </p>
                      <div className="premium-service-actions">
                        <a
                          className="service-learn-link"
                          href="/services/debt-resolution-support"
                        >
                          {" Learn More "}
                          <i
                            className="fa-solid fa-arrow-right"
                            aria-hidden="true"
                          />
                        </a>
                        <a className="service-consult-link" href="/contact">
                          {" Get Consultation "}
                        </a>
                      </div>
                    </article>
                  </div>
                </div>
              )}
              <div className="services-cta">
                <div>
                  <span className="section-kicker">
                    Start with a conversation
                  </span>
                  <h2>Need Help Managing Your Debt?</h2>
                  <p>
                    Connect with our team to understand your available options.
                  </p>
                  <div className="services-contact">
                    <a
                      href={
                        settings.phone
                          ? "tel:" + settings.phone
                          : "tel:8737959644"
                      }
                    >
                      {settings.phone || "8737959644"}
                    </a>
                    <a
                      href={
                        settings.email
                          ? "mailto:" + settings.email
                          : "mailto:rahul.debtresolution@gmail.com"
                      }
                    >
                      {settings.email || "rahul.debtresolution@gmail.com"}
                    </a>
                  </div>
                </div>
                <a className="btn services-cta-button" href="/contact">
                  {" Get Free Consultation "}
                  <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
  ) : null;

  const sectionsByName = {
    trust: trustSection,
    about: aboutSection,
    services: servicesSection,
  };

  return (
    <>
      {slides.length ? (
        <Hero className="hero home-hero" slides={slides} />
      ) : (
        <section
          className="hero home-hero"
          aria-label="Karza Mukt Solution"
          style={{
            "--hero-background":
              "url('/images/hero/From Debt to Financial Freedom-2.png')",
          }}
        >
          <div className="container hero-content">
            <div className="hero-copy">
              <span className="hero-kicker">
                <span aria-hidden="true" />
                Debt management assistance
              </span>
              <h1>
                {settings.hero_heading ||
                  "A Clearer Path Towards Managing Your Debt"}
              </h1>
              <p>
                {settings.hero_description ||
                  "Understand your available options with transparent guidance and customer-focused support."}
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href={heroUrl || "/contact"}>
                  {settings.hero_button_text || "Get Free Consultation"}
                </a>
                <a className="btn hero-secondary-action" href="/services">
                  Explore Services
                </a>
              </div>
              <p className="hero-disclaimer">
                Every situation is different. Available options and outcomes
                depend on individual circumstances and relevant terms.
              </p>
            </div>
          </div>
        </section>
      )}
      {orderedKeys.map((name) => sectionsByName[name])}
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
              {settings.process_cta_text || "Get Started Today"}
            </a>
          </div>
        </div>
      </section>
      <section
        className="section home-why-section"
        aria-labelledby="why-heading"
        style={{
          "--why-background":
            "url('/images/debt-Free Financial Recovery Banner.png')",
        }}
      >
        <div className="container">
          <div className="section-head">
            <span className="section-kicker">What matters to us</span>
            <h2 id="why-heading">A thoughtful approach at every step</h2>
            <p>
              Debt decisions deserve clear information, careful consideration
              and respectful communication.
            </p>
          </div>
          <div className="why-grid">
            <article className="why-card">
              <i className="fa-solid fa-eye" aria-hidden="true" />
              <h3>Transparent communication</h3>
              <p>Clear explanations without unnecessary complexity.</p>
            </article>
            <article className="why-card">
              <i className="fa-solid fa-heart" aria-hidden="true" />
              <h3>Customer-focused approach</h3>
              <p>Your circumstances and priorities guide the conversation.</p>
            </article>
            <article className="why-card">
              <i className="fa-solid fa-list-check" aria-hidden="true" />
              <h3>Clear process</h3>
              <p>Understand each step before deciding how to proceed.</p>
            </article>
            <article className="why-card">
              <i className="fa-solid fa-headset" aria-hidden="true" />
              <h3>Responsive support</h3>
              <p>A team ready to answer your questions.</p>
            </article>
            <article className="why-card">
              <i className="fa-solid fa-scale-balanced" aria-hidden="true" />
              <h3>Balanced information</h3>
              <p>Review possible benefits and limitations together.</p>
            </article>
            <article className="why-card">
              <i className="fa-solid fa-route" aria-hidden="true" />
              <h3>Your decision</h3>
              <p>You choose how to proceed after understanding the options.</p>
            </article>
          </div>
        </div>
      </section>
      <section className="home-final-cta" aria-labelledby="home-cta-heading">
        <div className="container home-final-cta-inner">
          <div>
            <span className="section-kicker">
              Take the next step at your pace
            </span>
            <h2 id="home-cta-heading">Need help understanding your options?</h2>
            <p>Connect with our team for a clear, respectful conversation.</p>
          </div>
          <div className="home-final-cta-actions">
            <a className="btn home-final-cta-button" href="/contact">
              {" Get Free Consultation "}
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </a>
            <a
              className="home-final-phone"
              href={settings.phone ? "tel:" + settings.phone : "tel:8737959644"}
            >
              {settings.phone || "8737959644"}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
