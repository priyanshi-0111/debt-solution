import React from "react";
export default function Layout({ services, children, settings }) {
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a
            className="brand"
            href="/"
            aria-label={settings.title || "Karza Mukt Solution"}
          >
            <img
              className="brand-mark"
              src={settings.image || "/images/karza-mukt-logo.webp"}
              alt=""
            />
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-label="Open navigation"
            aria-expanded="false"
            aria-controls="primary-navigation"
          >
            <i className="fa-solid fa-bars" aria-hidden="true" />
          </button>
          <nav
            className="main-nav"
            id="primary-navigation"
            aria-label="Main navigation"
          >
            <a
              className={location.pathname === "/" ? "active" : undefined}
              href="/"
            >
              Home
            </a>
            <a
              className={location.pathname === "/about" ? "active" : undefined}
              href="/about"
            >
              About Us
            </a>
            <div className="nav-dropdown">
              <button
                className="nav-dropdown-toggle"
                type="button"
                aria-expanded="false"
                aria-controls="service-dropdown"
              >
                {" Services "}
                <i className="fa-solid fa-chevron-down" aria-hidden="true" />
              </button>
              <div
                className="dropdown-menu"
                id="service-dropdown"
                aria-label="Service pages"
              >
                <a
                  href="/services"
                  className={
                    location.pathname === "/services" ? "active" : undefined
                  }
                >
                  All Services
                </a>
                {services.length ? (
                  services.map((s) => (
                    <a
                      key={s._id}
                      href={"/services/" + s.slug}
                      className={
                        location.pathname === "/services/" + s.slug
                          ? "active"
                          : undefined
                      }
                    >
                      {s.title}
                    </a>
                  ))
                ) : (
                  <>
                    <a
                      href="/services/credit-card-debt-assistance"
                      className={
                        location.pathname ===
                        "/services/credit-card-debt-assistance"
                          ? "active"
                          : undefined
                      }
                    >
                      Credit Card Debt Assistance
                    </a>
                    <a
                      href="/services/personal-loan-debt-assistance"
                      className={
                        location.pathname ===
                        "/services/personal-loan-debt-assistance"
                          ? "active"
                          : undefined
                      }
                    >
                      Personal Loan Debt Assistance
                    </a>
                    <a
                      href="/services/debt-resolution-support"
                      className={
                        location.pathname ===
                        "/services/debt-resolution-support"
                          ? "active"
                          : undefined
                      }
                    >
                      Debt Resolution Support
                    </a>
                    <a
                      href="/services/multiple-loan-management"
                      className={
                        location.pathname ===
                        "/services/multiple-loan-management"
                          ? "active"
                          : undefined
                      }
                    >
                      Multiple Loan Management
                    </a>
                    <a
                      href="/services/financial-consultation"
                      className={
                        location.pathname === "/services/financial-consultation"
                          ? "active"
                          : undefined
                      }
                    >
                      Financial Consultation
                    </a>
                  </>
                )}
              </div>
            </div>
            <a
              className={
                location.pathname === "/how-it-works" ? "active" : undefined
              }
              href="/how-it-works"
            >
              How It Works
            </a>
            <a
              className={
                location.pathname === "/contact" ? "active" : undefined
              }
              href="/contact"
            >
              Contact
            </a>
          </nav>
          <div className="header-actions">
            <a className="btn btn-primary" href="/contact">
              Get Consultation
            </a>
          </div>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="footer-brand">
              <img
                className="footer-logo"
                src={settings.image || "/images/karza-mukt-logo.webp"}
                alt="Karza Mukt Solution"
              />
            </div>
            <p>
              Professional debt resolution guidance with a focus on
              transparency, customer support and informed financial decisions.
            </p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <a href="/">Home</a>
            <a href="/about">About Us</a>
            <a href="/services">Services</a>
            <a href="/how-it-works">How It Works</a>
            <a href="/faqs">FAQs</a>
            <a href="/documents">Documents</a>
            <a href="/contact">Contact Us</a>
          </div>
          <div>
            <h4>Contact Details</h4>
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
            <p>
              <i className="fa-solid fa-clock" />
              {" 24 Hours / 6 Days"}
            </p>
          </div>
          <div>
            <h4>Services</h4>
            <a href="/services/credit-card-debt-assistance">
              Credit Card Debt Assistance
            </a>
            <a href="/services/personal-loan-debt-assistance">
              Personal Loan Debt Assistance
            </a>
            <a href="/services/debt-resolution-support">
              Debt Resolution Support
            </a>
            <a href="/services/multiple-loan-management">
              Multiple Loan Management
            </a>
            <a href="/services/financial-consultation">
              Financial Consultation
            </a>
            <a href="/services/debt-resolution-support">
              Debt Resolution Support
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            Copyright © 2026 Karza Mukt Solution. All Rights Reserved.
          </span>
          <div>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/terms-and-conditions">Terms and Conditions</a>
            <a href="/financial-disclaimer">Financial Disclaimer</a>
          </div>
        </div>
      </footer>
    </>
  );
}
