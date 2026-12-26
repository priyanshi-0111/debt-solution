import React from "react";
export default function About({ settings }) {
  return (
    <>
      <section className="page-hero page-hero-light">
        <div className="container">
          <span className="section-kicker">About us</span>
          <h1>{settings.about_page_title || "About Karza Mukt Solution"}</h1>
          <p>
            {settings.about_page_intro ||
              "A transparent approach to understanding debt resolution options."}
          </p>
        </div>
      </section>
      <section className="section about-page-section">
        <div className="container content-grid home-intro-grid">
          <div className="home-intro-visual">
            <img
              src="/assets/images/financial-guidance-illustration.svg"
              alt=""
              loading="lazy"
            />
            <span className="intro-visual-caption">
              <i className="fa-solid fa-circle-check" aria-hidden="true" />
              {" Clarity before decisions"}
            </span>
          </div>
          <div className="prose home-intro-copy">
            <span className="section-kicker">
              Guidance that starts with listening
            </span>
            <h2>
              {settings.about_page_heading ||
                "Professional guidance when financial obligations feel complex"}
            </h2>
            <p>
              {settings.about_page_description ||
                "Karza Mukt Solution helps individuals understand the debt resolution landscape, the practical implications of available options and the questions they should ask before proceeding."}
            </p>
            <p>
              We believe informed decisions begin with clear communication. Our
              role is to explain the process, applicable limitations and
              relevant next steps without making unsupported promises.
            </p>
            <a className="btn btn-primary" href="/contact">
              {"Talk to Our Team "}
              <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
