// Pure helpers used by the MCP server and the tests.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, "..", "data");
const load = (name) => JSON.parse(readFileSync(join(dataDir, name), "utf8"));

export const SITES = load("sites.json");
export const CERTS = load("certs.json").certs;
export const GLOSSARY = load("glossary.fa.json").terms;

export const YOUTUBE_CHANNEL = "https://www.youtube.com/channel/UCLKX2zF8_iIRzKH6mKyjuyA";

// ---------- sites ----------

const hostMatches = (host, domain) => host === domain || host.endsWith("." + domain);

/** Decide whether a URL may be read. Returns {ok, site?, reason?}. */
export function checkUrl(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return { ok: false, reason: "آدرس معتبر نیست. (invalid URL)" };
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") {
    return { ok: false, reason: "فقط آدرس‌های http و https پشتیبانی می‌شوند." };
  }
  const host = u.hostname.toLowerCase();
  const blocked = SITES.blocked.find((b) => hostMatches(host, b.domain));
  if (blocked) {
    return {
      ok: false,
      reason:
        "این سایت برگزارکننده‌ی آزمون است (" + blocked.reason + "). همیار آموزش برای یادگیری و آزمون آزمایشی است، نه آزمون اصلی. استفاده از ابزار کمکی در آزمون نظارت‌شده می‌تواند مدرک را باطل کند.",
    };
  }
  const site = SITES.allowed.find((s) => hostMatches(host, s.domain));
  if (!site) {
    return {
      ok: false,
      reason:
        "این سایت در لیست سایت‌های آموزشی منتخب نیست: " + host + ". برای اضافه کردنش فایل data/sites.json را ویرایش کنید یا متن درس را مستقیم به ابزار prepare_translation بدهید.",
    };
  }
  return { ok: true, site };
}

// ---------- html to text ----------

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z0-9#]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

/** Turn an HTML page into readable Markdown-ish text. No dependencies. */
export function htmlToText(html) {
  let s = String(html);
  const title = (s.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  // Prefer the main content when the page marks it.
  const main = s.match(/<main[\s\S]*?<\/main>/i) || s.match(/<article[\s\S]*?<\/article>/i);
  if (main) s = main[0];
  s = s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript|svg|nav|footer|header|form|iframe|template)[\s\S]*?<\/\1>/gi, "")
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => "\n\n" + "#".repeat(+n) + " " + t + "\n\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<(pre)[^>]*>([\s\S]*?)<\/pre>/gi, (_, __, t) => "\n```\n" + t + "\n```\n")
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|tr|table|ul|ol|blockquote)>/gi, "\n\n")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "$2")
    .replace(/<[^>]+>/g, "");
  s = decodeEntities(s)
    .replace(/[ \t\f\v\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/^[-•]\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { title: title ? decodeEntities(title.replace(/\s+/g, " ").trim()) : null, text: s };
}

/** Split long text into pages on paragraph boundaries. */
export function paginate(text, maxChars = 6000) {
  const paras = text.split(/\n\n/);
  const pages = [];
  let cur = "";
  for (const p of paras) {
    if (cur && cur.length + p.length + 2 > maxChars) {
      pages.push(cur);
      cur = "";
    }
    if (p.length > maxChars) {
      for (let i = 0; i < p.length; i += maxChars) pages.push(p.slice(i, i + maxChars));
      continue;
    }
    cur = cur ? cur + "\n\n" + p : p;
  }
  if (cur) pages.push(cur);
  return pages.length ? pages : [""];
}

// ---------- glossary ----------

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Words that identify an entry: full English name and the short form in brackets. */
function keysOf(entry) {
  const keys = new Set();
  for (const part of entry.en.split(/\s*[/()]\s*/)) {
    const k = norm(part);
    if (k.length >= 2) keys.add(k);
  }
  return [...keys];
}

/** Find an entry by English or Persian name. */
export function lookupTerm(term) {
  const q = norm(term);
  const fa = term.trim();
  return (
    GLOSSARY.find((e) => keysOf(e).includes(q) || e.fa.split(/\s*\/\s*/).includes(fa)) ||
    GLOSSARY.find((e) => keysOf(e).some((k) => k.includes(q) || (q.length > 3 && q.includes(k)))) ||
    null
  );
}

/** Glossary entries whose English name appears in a text. */
export function termsInText(text, limit = 40) {
  const t = " " + norm(text) + " ";
  const hits = [];
  for (const e of GLOSSARY) {
    if (keysOf(e).some((k) => k.length >= 3 && t.includes(" " + k + " "))) hits.push(e);
    if (hits.length >= limit) break;
  }
  return hits;
}

export const glossaryLines = (entries) =>
  entries.map((e) => "- " + e.en + " = " + e.fa).join("\n");

// ---------- instructions for the host model ----------

export const TRANSLATE_RULES = `قانون‌های ترجمه (برای مدلی که این متن را ترجمه می‌کند):
1. متن را به فارسی روان و محاوره‌ای-رسمی ترجمه کن؛ جمله‌ها کوتاه باشند.
2. اصطلاح فنی را بار اول به این شکل بنویس: معادل فارسی (English term). بعد از آن فقط معادل فارسی کافی است.
3. از واژه‌نامه‌ی زیر استفاده کن تا ترجمه‌ی اصطلاح‌ها در همه‌ی درس‌ها یکی باشد.
4. کد، دستور، اسم سرویس و محصول (مثل OCI، Bedrock، Gemini) را ترجمه نکن.
5. عددها، واحدها و نمونه‌کدها را دست نزن.
6. اگر جمله‌ای فنی و سخت است، بعد از ترجمه یک خط «💡 به زبان ساده:» با یک مثال روزمره اضافه کن.
7. آخر ترجمه یک بخش «اصطلاح‌های این درس» با فهرست اصطلاح‌ها و یک خط توضیح بگذار.`;

export const EXAM_NOTE =
  "یادآوری: این ابزار برای یادگیری و آزمون آزمایشی است. در آزمون اصلی و نظارت‌شده از هیچ ابزار کمکی استفاده نکن؛ مدرک ممکن است باطل شود.";

export function studyPlan(cert, days) {
  const mods = cert.modules;
  const n = Math.max(1, Math.min(Math.round(days), 60));
  const study = Math.max(1, n - (n >= 3 ? 1 : 0)); // keep the last day for review when there is room
  const plan = [];
  for (let d = 0; d < study; d++) {
    const a = Math.floor((d * mods.length) / study);
    const b = Math.floor(((d + 1) * mods.length) / study);
    const topics = mods.slice(a, b);
    plan.push({ day: d + 1, topics: topics.length ? topics : ["مرور و آزمون تمرینی (Review and practice quiz)"] });
  }
  if (study < n) plan.push({ day: n, topics: ["مرور کل اصطلاح‌ها و آزمون آزمایشی کامل (Full practice exam)"] });
  return plan;
}
