import Link from "next/link";
import React from "react";
import { ThemeToggleButton2 as ThemeToggleButton } from "@/components/ui/skiper-ui/skiper4";
export default function Layout({ services, children, settings }) {
  return (
    <>
        <header className="site-header">
          <div className="container header-inner">
            <Link
              className="brand"
              href="/"
              aria-label={settings.title || "Karza Mukt Solution"}
            >
              <img
                className="brand-mark"
                src={settings.image || "/images/karza-mukt-logo.webp"}
                alt=""
              />
            </Link>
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
              <Link
                className={location.pathname === "/" ? "active" : undefined}
                href="/"
              >
                Home
              </Link>
              <Link
                className={location.pathname === "/about" ? "active" : undefined}
                href="/about"
              >
                About Us
              </Link>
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
                  <Link
                    href="/services"
                    className={
                      location.pathname === "/services" ? "active" : undefined
                    }
                  >
                    All Services
                  </Link>
                  {services.length ? (
                    services.map((s) => (
                      <Link
                        key={s._id}
                        href={"/services/" + s.slug}
                        className={
                          location.pathname === "/services/" + s.slug
                            ? "active"
                            : undefined
                        }
                      >
                        {s.title}
                      </Link>
                    ))
                  ) : (
                    <>
                      <Link
                        href="/services/credit-card-debt-assistance"
                        className={
                          location.pathname ===
                          "/services/credit-card-debt-assistance"
                            ? "active"
                            : undefined
                        }
                      >
                        Credit Card Debt Assistance
                      </Link>
                      <Link
                        href="/services/personal-loan-debt-assistance"
                        className={
                          location.pathname ===
                          "/services/personal-loan-debt-assistance"
                            ? "active"
                            : undefined
                        }
                      >
                        Personal Loan Debt Assistance
                      </Link>
                      <Link
                        href="/services/debt-resolution-support"
                        className={
                          location.pathname ===
                          "/services/debt-resolution-support"
                            ? "active"
                            : undefined
                        }
                      >
                        Debt Resolution Support
                      </Link>
                      <Link
                        href="/services/multiple-loan-management"
                        className={
                          location.pathname ===
                          "/services/multiple-loan-management"
                            ? "active"
                            : undefined
                        }
                      >
                        Multiple Loan Management
                      </Link>
                      <Link
                        href="/services/financial-consultation"
                        className={
                          location.pathname === "/services/financial-consultation"
                            ? "active"
                            : undefined
                        }
                      >
                        Financial Consultation
                      </Link>
                    </>
                  )}
                </div>
              </div>
              <Link
                className={
                  location.pathname === "/how-it-works" ? "active" : undefined
                }
                href="/how-it-works"
              >
                How It Works
              </Link>
              <Link
                className={
                  location.pathname === "/contact" ? "active" : undefined
                }
                href="/contact"
              >
                Contact
              </Link>
            </nav>
            <ThemeToggleButton variant="circle" start="top-right" />
            <div className="header-actions">
              <Link className="btn btn-primary" href="/contact">
                Get Consultation
              </Link>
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
            <Link href="/">Home</Link>
            <Link href="/about">About Us</Link>
            <Link href="/services">Services</Link>
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/faqs">FAQs</Link>
            <Link href="/documents">Documents</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
          <div>
            <h4>Contact Details</h4>
            <Link
              href={settings.phone ? "tel:" + settings.phone : "tel:8737959644"}
            >
              {settings.phone || " 8737959644"}
            </Link>
            <Link
              href={
                settings.email
                  ? "mailto:" + settings.email
                  : "mailto:rahul.debtresolution@gmail.com"
              }
            >
              {settings.email || " rahul.debtresolution@gmail.com"}
            </Link>
            <p>
              <i className="fa-solid fa-clock" />
              {" 24 Hours / 6 Days"}
            </p>
          </div>
          <div>
            <h4>Services</h4>
            <Link href="/services/credit-card-debt-assistance">
              Credit Card Debt Assistance
            </Link>
            <Link href="/services/personal-loan-debt-assistance">
              Personal Loan Debt Assistance
            </Link>
            <Link href="/services/debt-resolution-support">
              Debt Resolution Support
            </Link>
            <Link href="/services/multiple-loan-management">
              Multiple Loan Management
            </Link>
            <Link href="/services/financial-consultation">
              Financial Consultation
            </Link>
            <Link href="/services/debt-resolution-support">
              Debt Resolution Support
            </Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>
            Copyright © 2026 Karza Mukt Solution. All Rights Reserved.
          </span>
          <div>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms-and-conditions">Terms and Conditions</Link>
            <Link href="/financial-disclaimer">Financial Disclaimer</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
