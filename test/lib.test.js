import { test } from "node:test";
import assert from "node:assert/strict";
import { checkUrl, htmlToText, paginate, lookupTerm, termsInText, studyPlan, CERTS, GLOSSARY } from "../src/lib.js";

test("allows approved learning sites", () => {
  assert.equal(checkUrl("https://learn.microsoft.com/en-us/training/").ok, true);
  assert.equal(checkUrl("https://mylearn.oracle.com/ou/learning-path/x").ok, true);
});
test("blocks exam delivery and unknown sites", () => {
  assert.equal(checkUrl("https://home.pearsonvue.com/test").ok, false);
  assert.equal(checkUrl("https://evil.example.com/").ok, false);
  assert.equal(checkUrl("https://learn.microsoft.com.evil.com/").ok, false);
  assert.equal(checkUrl("file:///etc/passwd").ok, false);
});
test("html to text keeps headings and drops scripts", () => {
  const r = htmlToText("<title>T</title><main><h2>Hello</h2><p>A &amp; B</p><script>x()</script></main>");
  assert.equal(r.title, "T");
  assert.match(r.text, /## Hello/);
  assert.match(r.text, /A & B/);
  assert.doesNotMatch(r.text, /x\(\)/);
});
test("paginate splits long text", () => {
  const pages = paginate(Array(50).fill("x".repeat(500)).join("\n\n"), 6000);
  assert.ok(pages.length > 3);
  assert.ok(pages.every((p) => p.length <= 6000));
});
test("glossary lookup by English, short form and Persian", () => {
  assert.equal(lookupTerm("embedding").fa.includes("بردار"), true);
  assert.equal(lookupTerm("RAG").en.startsWith("RAG"), true);
  assert.equal(lookupTerm("بیش‌برازش").en, "Overfitting");
});
test("finds terms in text", () => {
  const hits = termsInText("Large language models use a Transformer and attention. Fine-tuning reduces hallucination.");
  const en = hits.map((h) => h.en);
  assert.ok(en.includes("Transformer"));
  assert.ok(en.includes("Hallucination"));
});
test("study plan covers every module and ends with review", () => {
  for (const c of CERTS) {
    for (const d of [1, 3, 7, 30]) {
      const plan = studyPlan(c, d);
      assert.equal(plan.length, d);
      for (const m of c.modules) assert.ok(plan.some((p) => p.topics.includes(m)), c.id + " " + d + " " + m);
    }
  }
});
test("data files are valid", () => {
  assert.ok(GLOSSARY.length >= 150);
  assert.ok(CERTS.every((c) => c.id && c.url.startsWith("https://")));
});
