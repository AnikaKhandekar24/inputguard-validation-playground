"use client";

import { useState } from "react";

const labs = {
  login: {
    number: "01",
    title: "Login form",
    subtitle: "SQL injection defense",
    sample: { email: "' OR 1=1 --", password: "anything" }
  },
  comment: {
    number: "02",
    title: "Comment box",
    subtitle: "Cross-site scripting defense",
    sample: { comment: "<script>alert('stolen')</script>" }
  },
  search: {
    number: "03",
    title: "Search bar",
    subtitle: "Query and command defense",
    sample: { query: "security; DROP TABLE articles --" }
  }
};

async function callApi(type, payload) {
  const response = await fetch(`/api/validate/${type}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error), { data });
  return data;
}

export default function InputGuard() {
  const [active, setActive] = useState("login");
  const [values, setValues] = useState({ email: "", password: "", comment: "", query: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function choose(type) {
    setActive(type);
    setResult(null);
  }

  function set(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
    setResult(null);
  }

  function useSample() {
    setValues((current) => ({ ...current, ...labs[active].sample }));
    setResult(null);
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    const payload = active === "login"
      ? { email: values.email, password: values.password }
      : active === "comment"
        ? { comment: values.comment }
        : { query: values.query };
    try {
      setResult({ ok: true, ...(await callApi(active, payload)) });
    } catch (error) {
      setResult({ ok: false, error: error.message, ...(error.data || {}) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header>
        <a className="brand" href="#">
          <span className="mark"><b>&gt;_</b></span>
          <span>INPUT<span>GUARD</span></span>
        </a>
        <div className="status"><i /> SAFE SIMULATION · NO CODE EXECUTED</div>
      </header>

      <section className="hero">
        <div className="eyebrow">PROJECT 06 <i /> OWASP LEARNING LAB</div>
        <h1>Never trust<br/><em>raw input.</em></h1>
        <p>See how ordinary form fields can become attack surfaces, then watch validation turn unpredictable text into controlled data.</p>
        <div className="heroRule">
          <span>CORE RULE</span>
          <strong>Validate on the server. Encode at the output. Parameterize every query.</strong>
        </div>
      </section>

      <section className="playground">
        <nav className="labNav" aria-label="Validation exercises">
          {Object.entries(labs).map(([key, lab]) => (
            <button key={key} className={active === key ? "active" : ""} onClick={() => choose(key)}>
              <span>{lab.number}</span>
              <div><strong>{lab.title}</strong><small>{lab.subtitle}</small></div>
              <b>→</b>
            </button>
          ))}
        </nav>

        <div className="workbench">
          <div className="workbenchHead">
            <div><span>EXERCISE {labs[active].number}</span><h2>{labs[active].title}</h2></div>
            <button className="sampleButton" onClick={useSample}>Load attack sample</button>
          </div>

          <form onSubmit={submit}>
            {active === "login" && <>
              <Field label="Email address" value={values.email} setValue={(v) => set("email", v)} placeholder="student@example.com"/>
              <Field label="Password" type="password" value={values.password} setValue={(v) => set("password", v)} placeholder="At least 8 characters"/>
            </>}
            {active === "comment" && <label className="field"><span>Comment</span><textarea value={values.comment} onChange={(e) => set("comment", e.target.value)} placeholder="Write a sample comment..." maxLength="600"/></label>}
            {active === "search" && <Field label="Search query" value={values.query} setValue={(v) => set("query", v)} placeholder="Search security articles"/>}
            <button className="validateButton" disabled={loading}>{loading ? "Inspecting..." : "Validate on server"}<span>→</span></button>
          </form>

          <UnsafePreview active={active} values={values}/>
        </div>

        <aside className="resultPanel">
          {!result ? <EmptyResult/> : <ResultView result={result} active={active}/>}
        </aside>
      </section>

      <section className="principles">
        <div className="principleIntro"><span>04 / DEFENSE LAYERS</span><h2>Validation is a system,<br/>not a single regex.</h2></div>
        <div className="principleGrid">
          <article><span>01</span><div className="icon">[ ]</div><h3>Allow known shapes</h3><p>Define expected type, length, format, and range. Reject data that falls outside the contract.</p></article>
          <article><span>02</span><div className="icon">&lt;/&gt;</div><h3>Encode for context</h3><p>HTML, URLs, JavaScript, and SQL each need the correct output treatment. One sanitizer cannot cover every context.</p></article>
          <article><span>03</span><div className="icon">?</div><h3>Parameterize queries</h3><p>Placeholders keep user data separate from database instructions, making SQL syntax inside input powerless.</p></article>
          <article><span>04</span><div className="icon">⇄</div><h3>Check on both sides</h3><p>Client checks improve usability. Server checks provide security because clients can always be bypassed.</p></article>
        </div>
      </section>

      <section className="comparison">
        <div className="comparisonHead"><span>05 / SAFE DESIGN</span><h2>From risky string to controlled value.</h2></div>
        <div className="compareGrid">
          <div className="bad"><span>UNSAFE</span><code>{`query = "SELECT * FROM users WHERE email='" + input + "'"`}</code><p>Input is merged with instructions. Special characters can change the query’s meaning.</p></div>
          <div className="arrow">→</div>
          <div className="good"><span>SAFER</span><code>{`db.query("... WHERE email = ?", [input])`}</code><p>The database receives the command and user value separately. Input remains data.</p></div>
        </div>
      </section>

      <footer><a className="brand" href="#"><span className="mark">&gt;_</span><span>INPUT<span>GUARD</span></span></a><p>Educational simulation. Malicious samples are displayed as inert text only.</p><span>NODE.JS · NEXT.JS · 2026</span></footer>
    </main>
  );
}

function Field({ label, type = "text", value, setValue, placeholder }) {
  return <label className="field"><span>{label}</span><input required type={type} value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder}/></label>;
}

function UnsafePreview({ active, values }) {
  let preview = "";
  if (active === "login") preview = `SELECT * FROM users WHERE email = '${values.email || "INPUT"}' AND password = '${values.password ? "••••" : "INPUT"}'`;
  if (active === "comment") preview = `<div class="comment">${values.comment || "INPUT"}</div>`;
  if (active === "search") preview = `SELECT title FROM articles WHERE title LIKE '%${values.query || "INPUT"}%'`;
  return <div className="unsafePreview"><div><span>UNSAFE STRING BUILDING · SIMULATION</span><b>DO NOT USE</b></div><code>{preview}</code><p>This preview is never executed. It demonstrates why mixing raw input with code or markup is dangerous.</p></div>;
}

function EmptyResult() {
  return <div className="emptyResult"><div className="scannerGraphic"><span/><span/><b>?</b></div><strong>Awaiting input</strong><p>The server response and defense explanation will appear here.</p></div>;
}

function ResultView({ result, active }) {
  const displayValue = active === "login" ? result.normalized?.email : active === "comment" ? result.sanitized : result.cleaned;
  return <div className="resultView">
    <div className="resultHead"><span>SERVER VERDICT</span><b className={result.ok ? "accepted" : "blocked"}>{result.ok ? "ACCEPTED" : "BLOCKED"}</b></div>
    <div className={`verdictIcon ${result.ok ? "ok" : "no"}`}>{result.ok ? "✓" : "×"}</div>
    <h2>{result.ok ? result.changed ? "Sanitized safely" : "Input accepted" : "Input rejected"}</h2>
    <p>{result.explanation || result.rule || result.error}</p>
    {displayValue && <div className="outputBlock"><span>SAFE OUTPUT</span><code>{displayValue}</code></div>}
    {result.safeQuery && <div className="outputBlock query"><span>PARAMETERIZED QUERY</span><code>{result.safeQuery}</code></div>}
    {!result.ok && <div className="outputBlock danger"><span>REASON</span><code>{result.error}</code></div>}
    <ul>
      <li><i/>Schema checked on the Node.js server</li>
      <li><i/>Length limits enforced</li>
      <li><i/>{active === "comment" ? "HTML encoded before display" : active === "search" ? "Characters normalized and allowlisted" : "Credentials kept outside SQL syntax"}</li>
    </ul>
  </div>;
}
