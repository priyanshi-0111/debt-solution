import React from "react";
import { DocumentsList } from "../components";
export default function Documents({ documents }) {
  return (
    <>
      <section className="page-hero page-hero-light">
        <div className="container">
          <span className="section-kicker">Resources</span>
          <h1>Documents</h1>
          <p>Public information documents from Karza Mukt Solution.</p>
        </div>
      </section>
      <section className="section">
        {documents.length ? (
          <DocumentsList
            className="container public-documents-list"
            documents={documents}
          />
        ) : (
          <div className="container public-documents-list">
            <div className="admin-empty-state">
              <i className="fa-regular fa-folder-open" />
              <strong>No public documents are available</strong>
              <span>
                Please check back later or contact our team for assistance.
              </span>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
