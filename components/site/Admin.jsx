import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

const labels = [
  "dashboard",
  "inquiries",
  "customers",
  "services",
  "hero-slides",
  "testimonials",
  "documents",
  "settings",
  "profile",
];
const customerLabels = ["dashboard", "inquiries", "profile"];
const title = (s) => s.replaceAll("_", " ").replaceAll("-", " ");

async function requestJson(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
  });
  const text = await response.text();
  let result = {};
  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    result = { error: "The server returned an invalid response." };
  }
  if (!response.ok) {
    const error = Error(result.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return result;
}

async function save(path, body, method = "POST", messages = {}) {
  const promise = requestJson(path, { method, body });
  toast.promise(promise, {
    loading: messages.loading || "Saving…",
    success: messages.success || "Saved successfully.",
    error: (error) =>
      error.message || "The request failed. Please try again.",
  });
  try {
    const result = await promise;
    window.setTimeout(() => {
      window.location.assign(result.redirect || window.location.pathname);
    }, 700);
    return true;
  } catch {
    return false;
  }
}

const submit =
  (path, multipart = false, messages = {}) =>
  (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    save(path, multipart ? data : new URLSearchParams(data), "POST", messages);
  };

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
}

function Delete({ path, apiBase }) {
  return (
    <button
      type="button"
      className="btn btn-outline"
      onClick={() =>
        window.confirm("Delete this record?") &&
        save(apiBase + path, null, "DELETE", {
          loading: "Deleting record…",
          success: "Record deleted.",
        })
      }
    >
      Delete
    </button>
  );
}

function Input({
  name,
  row = {},
  type = "text",
  required = false,
  ...rest
}) {
  const props = { name, required, defaultValue: row[name] ?? "", ...rest };
  return (
    <label>
      {title(name)}
      {type === "textarea" ? (
        <textarea {...props} />
      ) : (
        <input {...props} type={type} />
      )}
    </label>
  );
}

function Profile({ row, apiBase }) {
  return (
    <>
      <form
        onSubmit={submit(apiBase + "profile", false, {
          loading: "Saving profile…",
          success: "Profile updated.",
        })}
      >
        {["name", "email", "phone"].map((n) => (
          <Input
            key={n}
            row={row}
            name={n}
            type={n === "email" ? "email" : "text"}
            required={n !== "phone"}
          />
        ))}
        <button type="submit">Save profile</button>
      </form>
      <form
        onSubmit={submit(apiBase + "profile", false, {
          loading: "Updating password…",
          success: "Password changed successfully.",
        })}
      >
        {["current_password", "password", "password_confirmation"].map((n) => (
          <Input
            key={n}
            name={n}
            type="password"
            minLength={n === "current_password" ? undefined : 8}
            maxLength={n === "current_password" ? undefined : 72}
            autoComplete={
              n === "current_password" ? "current-password" : "new-password"
            }
            required
          />
        ))}
        <button type="submit">Change password</button>
      </form>
    </>
  );
}

function Editor({ row = {}, names = [], page, apiBase }) {
  const settings = page === "settings";
  const accept =
    page === "documents"
      ? ".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
      : ".png,.jpg,.jpeg,.webp";
  return (
    <form
      onSubmit={submit(apiBase + "content", true, {
        loading: settings ? "Saving settings…" : "Saving content…",
        success: settings ? "Settings saved." : "Content saved.",
      })}
    >
      <input type="hidden" name="type" value={page} />
      <input type="hidden" name="id" value={row._id || ""} />
      <Input name="title" row={row} required />
      <Input name="description" type="textarea" row={row} />
      {settings ? (
        <>
          <details>
            <summary>Page text, SEO and appearance</summary>
            {names.map((n) =>
              n.startsWith("hide_") ? (
                <label key={n}>
                  <input type="checkbox" name={n} defaultChecked={!!row[n]} />{" "}
                  {title(n)}
                </label>
              ) : (
                <Input key={n} name={n} row={row} />
              ),
            )}
          </details>
          {["phone", "email", "order"].map((n) => (
            <Input
              key={n}
              name={n}
              type={n === "email" ? "email" : "text"}
              row={{ order: "trust,about,services", ...row }}
              required
            />
          ))}
          {["navy", "teal", "gold", "bg", "text"].map((n) => (
            <Input
              key={n}
              name={n}
              type="color"
              row={{
                navy: "#102a43",
                teal: "#8e681f",
                gold: "#c99a3a",
                bg: "#f5f8fc",
                text: "#172b4d",
                ...row,
              }}
            />
          ))}
        </>
      ) : (
        <Input name="display_order" type="number" row={row} />
      )}
      {page === "services" && (
        <>
          <Input name="slug" row={row} required pattern="[a-z0-9-]+" />
          <Input name="icon" row={row} />
          <Input name="long_description" type="textarea" row={row} />
        </>
      )}
      {["documents", "hero-slides", "settings"].includes(page) && (
        <label>
          {settings ? "Logo" : page === "documents" ? "Document" : "Image"}
          <input
            type="file"
            name="file"
            accept={accept}
            required={!settings && !row.file}
          />
        </label>
      )}
      {row.file && (
        <a href={"/api/admin/documents/" + row._id + "/download"}>
          {row.filename || row.file}
        </a>
      )}
      {!settings && (
        <label>
          <input
            type="checkbox"
            name="active"
            defaultChecked={row.active ?? true}
          />{" "}
          {page === "documents" ? "Public download" : "Published"}
        </label>
      )}
      <button type="submit">Save</button>
      {row._id && !settings && (
        <Delete apiBase={apiBase} path={"content/" + row._id} />
      )}
    </form>
  );
}

function Records({ data, page, id, apiBase }) {
  const [q, set] = useState(""),
    [status, filter] = useState(""),
    [from, start] = useState(""),
    [to, end] = useState("");
  const allInquiries = data.inquiries || [];
  const rows = allInquiries.filter((r) => {
    const day = String(r.created_at || "").slice(0, 10);
    return (
      (!status || r.status === status) &&
      (!from || day >= from) &&
      (!to || day <= to) &&
      [r.name, r.email, r.phone, r.loan_type, r.reference_number]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase())
    );
  });
  const fields = [
    "reference_number",
    "name",
    "email",
    "phone",
    "loan_type",
    "outstanding_amount",
    "status",
    "created_at",
    "message",
  ];
  function download() {
    if (!rows.length) {
      toast.error("No matching inquiries to export.");
      return;
    }
    const csv = [fields, ...rows.map((r) => fields.map((k) => r[k]))]
      .map((line) =>
        line
          .map(
            (v) =>
              '"' +
              String(v ?? "")
                .replace(/^[=+@\-\t\r]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "inquiries.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success(`Exported ${rows.length} inquiries to CSV.`);
  }
  const opts = (data.statuses || []).map((s) => <option key={s}>{s}</option>);
  if (id) {
    const collection = Array.isArray(data[page]) ? data[page] : [];
    const r = collection.find((item) => item._id === id);
    if (!r) return <p>Record unavailable</p>;
    return (
      <article>
        <h2>{r.name}</h2>
        <p>
          {r.email} · {r.phone}
        </p>
        {page === "customers" ? (
          <>
            <button
              type="button"
              onClick={() =>
                save(apiBase + "customers/" + id, null, "POST", {
                  loading: "Updating customer status…",
                  success: r.status
                    ? "Customer disabled."
                    : "Customer enabled.",
                })
              }
            >
              {r.status ? "Disable" : "Enable"}
            </button>
            {allInquiries
              .filter((i) => String(i.user_id) === String(r._id))
              .map((i) => (
                <Link key={i._id} href={"/admin/inquiries/" + i._id}>
                  {i.reference_number}
                </Link>
              ))}
          </>
        ) : (
          <>
            <p>
              {r.reference_number} · {formatDate(r.created_at)} · Email{" "}
              {r.email_status}
            </p>
            <h3>
              {r.loan_type} · ₹{r.outstanding_amount}
            </h3>
            <p>{r.message}</p>
            {r.notes?.map((n, i) => (
              <p key={i}>
                {formatDate(n.date)} · {n.author} — {n.note}
              </p>
            ))}
            <form
              key={r._id + ":" + r.status}
              onSubmit={submit(apiBase + "inquiries/" + id, false, {
                loading: "Updating inquiry…",
                success: "Inquiry updated.",
              })}
            >
              <select name="status" defaultValue={r.status}>
                {opts}
              </select>
              <Input name="note" type="textarea" />
              <button type="submit">Update inquiry</button>
              <Delete apiBase={apiBase} path={"inquiries/" + id} />
            </form>
          </>
        )}
      </article>
    );
  }
  if (page === "customers")
    return (
      <>
        <input
          placeholder="Search customers"
          onChange={(e) => set(e.target.value)}
        />
        {(data.customers || [])
          .filter((c) =>
            [c.name, c.phone, c.email]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((c) => (
            <Link
              className="entry"
              key={c._id}
              href={"/admin/customers/" + c._id}
            >
              {c.name} · {c.email}
            </Link>
          ))}
      </>
    );
  return (
    <>
      {page === "dashboard" ? (
        <>
          <div className="metrics">
            {["All inquiries", ...(data.statuses || [])].map((s, i) => (
              <article key={s}>
                {s}
                <h2>
                  {i ? rows.filter((r) => r.status === s).length : rows.length}
                </h2>
              </article>
            ))}
          </div>
          <h2>Latest inquiries</h2>
        </>
      ) : (
        <article>
          <input
            placeholder="Search inquiries"
            onChange={(e) => set(e.target.value)}
          />
          <select onChange={(e) => filter(e.target.value)}>
            <option value="">All statuses</option>
            {opts}
          </select>
          <label>
            From
            <input type="date" onChange={(e) => start(e.target.value)} />
          </label>
          <label>
            To
            <input type="date" onChange={(e) => end(e.target.value)} />
          </label>
          <button type="button" onClick={download}>
            Export CSV
          </button>
        </article>
      )}
      {(page === "dashboard" ? rows.slice(0, 5) : rows).map((r) => (
        <Link className="entry" key={r._id} href={"/admin/inquiries/" + r._id}>
          <b>
            {r.reference_number} · {r.name}
          </b>
          <span>
            {r.loan_type} · {String(r.created_at || "").slice(0, 10)}
          </span>
          <strong>{r.status}</strong>
        </Link>
      ))}
      {!rows.length && <p>No matching inquiries</p>}
    </>
  );
}

export default function Admin() {
  const pathname = usePathname() || "/admin/dashboard";
  const [, , currentPage = "dashboard", id] = pathname.split("/");
  const apiBase = "/api/admin/";
  const [data, set] = useState();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setError("");
    requestJson("/api/admin")
      .then((d) => active && set(d))
      .catch((reason) => {
        if (!active) return;
        if (reason.status === 401) window.location.assign("/login");
        else {
          setError(reason.message);
          toast.error(reason.message || "Unable to load admin area.");
        }
      });
    return () => {
      active = false;
    };
  }, [pathname]);
  if (!data && !error) return <p role="status">Loading...</p>;
  if (error)
    return (
      <section role="alert">
        <p>Unable to load the admin area: {error}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </section>
    );
  const validPage = labels.includes(currentPage);
  const rows = (data.content || []).filter((r) => r.type === currentPage);
  return (
    <div className="workspace">
      <nav>
        <Link href="/">Karza Mukt Solution</Link>
        {labels.map((l) => (
          <Link
            key={l}
            className={currentPage === l ? "selected" : ""}
            href={"/admin/" + l}
          >
            {title(l)}
          </Link>
        ))}
        <button
          type="button"
          onClick={() =>
            save("/api/logout", null, "POST", {
              loading: "Signing out…",
              success: "Signed out.",
            })
          }
        >
          Sign out
        </button>
      </nav>
      <section>
        <h1>{title(currentPage)}</h1>
        {!validPage ? (
          <p>
            Page not found. <Link href="/admin/dashboard">Go to dashboard</Link>
          </p>
        ) : currentPage === "profile" ? (
          <Profile
            key={data.profile?.email || "profile"}
            apiBase={apiBase}
            row={data.profile}
          />
        ) : currentPage === "settings" ? (
          <Editor
            key={"settings:" + (rows[0]?._id || "new")}
            apiBase={apiBase}
            page={currentPage}
            names={data.names}
            row={rows[0]}
          />
        ) : ["dashboard", "inquiries", "customers"].includes(currentPage) ? (
          <Records apiBase={apiBase} data={data} page={currentPage} id={id} />
        ) : (
          <>
            <details>
              <summary>Add new</summary>
              <Editor
                key={currentPage + ":new"}
                apiBase={apiBase}
                page={currentPage}
              />
            </details>
            {rows.map((r) => (
              <details key={r._id}>
                <summary>
                  {r.title} · {r.active ? "Published" : "Hidden"}
                </summary>
                <Editor
                  key={currentPage + ":" + r._id}
                  apiBase={apiBase}
                  page={currentPage}
                  row={r}
                />
              </details>
            ))}
          </>
        )}
      </section>
    </div>
  );
}

export function Customer() {
  const pathname = usePathname() || "/customer/dashboard";
  const [, , currentPage = "dashboard", id] = pathname.split("/");
  const apiBase = "/api/customer/";
  const [data, set] = useState();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    setError("");
    requestJson("/api/customer")
      .then((d) => active && set(d))
      .catch((reason) => {
        if (!active) return;
        if (reason.status === 401) window.location.assign("/customer/login");
        else {
          setError(reason.message);
          toast.error(reason.message || "Unable to load your account.");
        }
      });
    return () => {
      active = false;
    };
  }, [pathname]);
  if (error)
    return (
      <section role="alert">
        <p>Unable to load your account: {error}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </section>
    );
  if (!data) return <p role="status">Loading...</p>;
  const validPage = customerLabels.includes(currentPage);
  const rows = id
    ? (data.inquiries || []).filter((i) => i._id === id)
    : data.inquiries || [];
  return (
    <div className="workspace">
      <nav>
        <Link href="/">Karza Mukt Solution</Link>
        {customerLabels.map((p) => (
          <Link
            key={p}
            className={currentPage === p ? "selected" : ""}
            href={"/customer/" + p}
          >
            {title(p)}
          </Link>
        ))}
        <Link href="/contact">New inquiry</Link>
        <button
          type="button"
          onClick={() =>
            save("/api/logout", null, "POST", {
              loading: "Signing out…",
              success: "Signed out.",
            })
          }
        >
          Sign out
        </button>
      </nav>
      <section>
        <h1>{title(currentPage)}</h1>
        {!validPage ? (
          <p>
            Page not found.{" "}
            <Link href="/customer/dashboard">Go to dashboard</Link>
          </p>
        ) : currentPage === "profile" ? (
          <Profile
            key={data.profile?.email || "profile"}
            apiBase={apiBase}
            row={data.profile}
          />
        ) : (
          <>
            <h2>{data.profile.name}</h2>
            {!rows.length && <p>No inquiries found</p>}
            {rows.map((r) => (
              <article key={r._id}>
                <Link href={"/customer/inquiries/" + r._id}>
                  {r.reference_number} · {r.status}
                </Link>
                <p>
                  {r.loan_type} · ₹{r.outstanding_amount}
                </p>
                {id && <p>{r.message}</p>}
              </article>
            ))}
          </>
        )}
      </section>
    </div>
  );
}
