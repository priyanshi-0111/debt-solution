import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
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
  if (!response.ok)
    throw Error(result.error || `Request failed (${response.status})`);
  return result;
}
async function save(path, body, method = "POST") {
  try {
    const result = await requestJson(path, { method, body });
    window.location.assign(result.redirect || window.location.pathname);
    return true;
  } catch (error) {
    window.alert(error.message || "The request failed. Please try again.");
    return false;
  }
}
const submit =
  (path, multipart = false) =>
  (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    save(path, multipart ? data : new URLSearchParams(data));
  };
function Delete({ path, apiBase }) {
  return (
    <button
      type="button"
      className="btn btn-outline"
      onClick={() =>
        window.confirm("Delete this record?") && save(apiBase + path, null, "DELETE")
      }
    >
      Delete
    </button>
  );
}
function Input({ name, row = {}, type = "text", required = false }) {
  const props = { name, required, defaultValue: row[name] ?? "" };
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
      <form onSubmit={submit(apiBase + "profile")}>
        {["name", "email", "phone"].map((n) => (
          <Input key={n} row={row} name={n} required={n !== "phone"} />
        ))}
        <button>Save profile</button>
      </form>
      <form onSubmit={submit(apiBase + "profile")}>
        {["current_password", "password", "password_confirmation"].map((n) => (
          <Input key={n} name={n} type="password" required />
        ))}
        <button>Change password</button>
      </form>
    </>
  );
}
function Editor({ row = {}, names = [], page, apiBase }) {
  const settings = page === "settings";
  return (
    <form onSubmit={submit(apiBase + "content", true)}>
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
                  <input type="checkbox" name={n} defaultChecked={!!row[n]} />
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
          <Input name="slug" row={row} required />
          <Input name="icon" row={row} />
          <Input name="long_description" type="textarea" row={row} />
        </>
      )}
      {["documents", "hero-slides", "settings"].includes(page) && (
        <label>
          {settings ? "Logo" : page === "documents" ? "Document" : "Image"}
          <input type="file" name="file" required={!settings && !row.file} />
        </label>
      )}
      {row.file && (
        <a href={"/api/admin/documents/" + row._id + "/download"}>
          {row.filename}
        </a>
      )}
      <label>
        <input
          type="checkbox"
          name="active"
          defaultChecked={row.active ?? true}
        />{" "}
        {page === "documents" ? "Public download" : "Published"}
      </label>
      <button>Save</button>
      {row._id && <Delete apiBase={apiBase} path={"content/" + row._id} />}
    </form>
  );
}
function Records({ data, page, id, apiBase }) {
  const [q, set] = useState(""),
    [status, filter] = useState(""),
    [from, start] = useState(""),
    [to, end] = useState("");
  const rows = data.inquiries.filter(
    (r) =>
      (!status || r.status === status) &&
      (!from || r.created_at >= from) &&
      (!to || r.created_at.slice(0, 10) <= to) &&
      [r.name, r.email, r.phone, r.loan_type, r.reference_number]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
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
    const csv = [fields, ...rows.map((r) => fields.map((k) => r[k]))]
      .map((line) =>
        line
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^[=+@\-\t\r]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "inquiries.csv";
    a.click();
  }
  const opts = data.statuses.map((s) => <option key={s}>{s}</option>);
  if (id) {
    const r = data[page].find((r) => r._id === id);
    if (!r) return "Record unavailable";
    return (
      <article>
        <h2>{r.name}</h2>
        <p>
          {r.email} · {r.phone}
        </p>
        {page === "customers" ? (
          <>
            <button onClick={() => save(apiBase + "customers/" + id)}>
              {r.status ? "Disable" : "Enable"}
            </button>
            {rows
              .filter((i) => String(i.user_id) === String(r._id))
              .map((i) => (
                <a key={i._id} href={"/admin/inquiries/" + i._id}>
                  {i.reference_number}
                </a>
              ))}
          </>
        ) : (
          <>
            <p>
              {r.reference_number} · {r.created_at} · Email {r.email_status}
            </p>
            <h3>
              {r.loan_type} · ₹{r.outstanding_amount}
            </h3>
            <p>{r.message}</p>
            {r.notes?.map((n, i) => (
              <p key={i}>
                {n.date} · {n.author} — {n.note}
              </p>
            ))}
            <form onSubmit={submit(apiBase + "inquiries/" + id)}>
              <select name="status" defaultValue={r.status}>
                {opts}
              </select>
              <Input name="note" type="textarea" />
              <button>Update inquiry</button>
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
        {data.customers
          .filter((c) =>
            [c.name, c.phone, c.email]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((c) => (
            <a className="entry" key={c._id} href={"/admin/customers/" + c._id}>
              {c.name} · {c.email}
            </a>
          ))}
      </>
    );
  return (
    <>
      {page === "dashboard" ? (
        <>
          <div className="metrics">
            {["All inquiries", ...data.statuses].map((s, i) => (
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
          <button onClick={download}>Export CSV</button>
        </article>
      )}
      {(page === "dashboard" ? rows.slice(0, 5) : rows).map((r) => (
        <Link className="entry" key={r._id} href={"/admin/inquiries/" + r._id}>
          <b>
            {r.reference_number} · {r.name}
          </b>
          <span>
            {r.loan_type} · {r.created_at.slice(0, 10)}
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
        if (reason.message.includes("sign in") || reason.message.includes("401"))
          window.location.assign("/login");
        else setError(reason.message);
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
  const rows = (data.content || []).filter((r) => r.type === currentPage);
  return (
    <div className="workspace">
      <nav>
        <a href="/">Karza Mukt Solution</a>
        {labels.map((l) => (
          <Link
            key={l}
            className={currentPage === l ? "selected" : ""}
            href={"/admin/" + l}
          >
            {title(l)}
          </Link>
        ))}
        <button onClick={() => save("/api/logout")}>Sign out</button>
      </nav>
      <section>
        <h1>{title(currentPage)}</h1>
        {currentPage === "profile" ? (
          <Profile apiBase={apiBase} row={data.profile} />
        ) : currentPage === "settings" ? (
          <Editor apiBase={apiBase} page={currentPage} names={data.names} row={rows[0]} />
        ) : ["dashboard", "inquiries", "customers"].includes(currentPage) ? (
          <Records apiBase={apiBase} data={data} page={currentPage} id={id} />
        ) : (
          <>
            <details>
              <summary>Add new</summary>
              <Editor apiBase={apiBase} page={currentPage} />
            </details>
            {rows.map((r) => (
              <details key={r._id}>
                <summary>
                  {r.title} · {r.active ? "Published" : "Hidden"}
                </summary>
                <Editor apiBase={apiBase} page={currentPage} row={r} />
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
        if (reason.message.includes("sign in") || reason.message.includes("401"))
          window.location.assign("/customer/login");
        else setError(reason.message);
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
  const rows = id
    ? (data.inquiries || []).filter((i) => i._id === id)
    : data.inquiries || [];
  return (
    <div className="workspace">
      <nav>
        <Link href="/">Karza Mukt Solution</Link>
        {["dashboard", "inquiries", "profile"].map((p) => (
          <Link key={p} href={"/customer/" + p}>
            {p}
          </Link>
        ))}
        <Link href="/customer/inquiries/create">New inquiry</Link>
        <button onClick={() => save("/api/logout")}>Sign out</button>
      </nav>
      <section>
        <h1>{currentPage}</h1>
        {currentPage === "profile" ? (
          <Profile apiBase={apiBase} row={data.profile} />
        ) : (
          <>
            <h2>{data.profile.name}</h2>
            {!rows.length && <p>No inquiries found</p>}
            {rows.map((r) => (
              <article key={r._id}>
                <a href={"/customer/inquiries/" + r._id}>
                  {r.reference_number} · {r.status}
                </a>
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
