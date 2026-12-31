#!/usr/bin/env node
// hamyar-amoozesh: an MCP server that helps Persian speakers learn AI and prepare for AI certifications.
// The server never calls a model itself. It fetches and cleans lesson text, adds the glossary
// and clear instructions, and the model the user already connected (Claude, DeepSeek, GPT...) does the translating.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  CERTS, GLOSSARY, SITES, YOUTUBE_CHANNEL, EXAM_NOTE, TRANSLATE_RULES,
  checkUrl, htmlToText, paginate, lookupTerm, termsInText, glossaryLines, studyPlan,
} from "./lib.js";

const VERSION = "0.1.0";
const text = (s) => ({ content: [{ type: "text", text: s }] });
const fail = (s) => ({ content: [{ type: "text", text: s }], isError: true });

const server = new McpServer({ name: "hamyar-amoozesh", version: VERSION });

// 1. Certifications list
server.tool(
  "list_certifications",
  "List free and paid AI certifications (Oracle, Google, AWS, Microsoft, Anthropic, Databricks, IBM, NVIDIA) with price, format and enrollment link. فهرست مدرک‌های هوش مصنوعی رایگان و پولی.",
  {
    filter: z.enum(["all", "free", "paid"]).default("all").describe("free = exam costs nothing, paid = exam has a fee"),
    level: z.enum(["any", "beginner", "intermediate"]).default("any"),
  },
  async ({ filter, level }) => {
    const rows = CERTS.filter(
      (c) =>
        (filter === "all" || (filter === "free" ? c.exam_price_usd === 0 : c.exam_price_usd > 0)) &&
        (level === "any" || c.level === level),
    );
    const kind = { certification: "مدرک رسمی", badge: "بج", "course-certificate": "گواهی پایان دوره" };
    const out = rows.map(
      (c) =>
        `## ${c.vendor}: ${c.name}\n` +
        `- id: ${c.id}\n- نوع: ${kind[c.type] || c.type} | سطح: ${c.level}\n` +
        `- آموزش: ${c.training} | آزمون: ${c.exam_price_usd === 0 ? "رایگان" : "$" + c.exam_price_usd} | نظارت‌شده: ${c.proctored ? "بله" : "نه"}\n` +
        `- قالب: ${c.format}\n- ${c.fa}\n- ثبت‌نام: ${c.url}\n` +
        `- آخرین بررسی قیمت: ${c.checked || "بررسی نشده؛ حتماً در سایت رسمی چک کن"}`,
    );
    return text(
      out.join("\n\n") +
        `\n\n---\nقیمت‌ها عوض می‌شوند؛ قبل از پرداخت در سایت رسمی چک کن.\nآموزش ویدیویی کامل: ${YOUTUBE_CHANNEL}`,
    );
  },
);

// 2. Study plan
server.tool(
  "study_plan",
  "Make a day-by-day Persian study plan for one certification. برنامه‌ی روزبه‌روز مطالعه برای یک مدرک.",
  {
    cert_id: z.string().describe("id from list_certifications, e.g. oracle-oci-ai-foundations"),
    days: z.number().int().min(1).max(60).default(7),
    hours_per_day: z.number().min(0.5).max(12).default(1),
  },
  async ({ cert_id, days, hours_per_day }) => {
    const cert = CERTS.find((c) => c.id === cert_id);
    if (!cert) return fail("مدرکی با این id پیدا نشد. idها: " + CERTS.map((c) => c.id).join(", "));
    const plan = studyPlan(cert, days);
    const lines = plan.map((p) => `- روز ${p.day} (${hours_per_day} ساعت): ${p.topics.join(" + ")}`);
    return text(
      `# برنامه‌ی مطالعه: ${cert.name}\n${cert.fa}\nلینک آموزش: ${cert.url}\n\n${lines.join("\n")}\n\n` +
        `روش هر روز:\n1. درس را با fetch_lesson بخوان.\n2. اصطلاح‌های سخت را با explain_term بپرس.\n3. آخر روز با practice_quiz خودت را بسنج.\n\n${EXAM_NOTE}`,
    );
  },
);

// 3. Fetch a lesson from an approved learning site
server.tool(
  "fetch_lesson",
  "Read a lesson page from an approved learning site (Oracle MyLearn, Google Skills, Microsoft Learn, AWS Skill Builder, Anthropic Academy, Databricks...) and return clean text with Persian translation rules and matching glossary terms. Pages that need login cannot be read; paste their text into prepare_translation instead. Exam delivery sites are blocked.",
  {
    url: z.string().url(),
    page: z.number().int().min(1).default(1).describe("long lessons are split into pages"),
    translate: z.boolean().default(true).describe("add translation instructions for the model"),
  },
  async ({ url, page, translate }) => {
    const chk = checkUrl(url);
    if (!chk.ok) return fail(chk.reason);
    let res;
    try {
      res = await fetch(url, {
        headers: { "user-agent": "hamyar-amoozesh/" + VERSION + " (+https://github.com/codedast/hamyar-amoozesh)", accept: "text/html,text/plain" },
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
      });
    } catch (e) {
      return fail("خواندن صفحه نشد (" + (e.cause?.code || e.message) + "). اگر سایت از اینترنت شما باز نمی‌شود، متن درس را کپی کن و به prepare_translation بده.");
    }
    if (!res.ok) return fail(`سایت جواب داد ${res.status}. اگر صفحه لاگین می‌خواهد، متن درس را کپی کن و به prepare_translation بده.`);
    const final = checkUrl(res.url);
    if (!final.ok) return fail(final.reason);
    const type = res.headers.get("content-type") || "";
    const body = await res.text();
    const { title, text: clean } = type.includes("html") ? htmlToText(body) : { title: null, text: body };
    if (clean.length < 200) {
      return fail("متن کمی در صفحه بود؛ احتمالاً صفحه لاگین می‌خواهد یا با جاوااسکریپت ساخته می‌شود. متن درس را کپی کن و به prepare_translation بده.");
    }
    const pages = paginate(clean);
    const p = Math.min(page, pages.length);
    const body2 = pages[p - 1];
    const terms = termsInText(body2);
    let out = `# ${title || url}\nمنبع: ${chk.site.name} | ${res.url}\nصفحه ${p} از ${pages.length}\n\n${body2}`;
    if (p < pages.length) out += `\n\n(ادامه: همین ابزار با page=${p + 1})`;
    if (translate) {
      out += `\n\n---\n${TRANSLATE_RULES}\n\nواژه‌نامه‌ی این صفحه:\n${glossaryLines(terms) || "- (اصطلاحی از واژه‌نامه پیدا نشد)"}`;
    }
    return text(out);
  },
);

// 4. Prepare any pasted text for translation
server.tool(
  "prepare_translation",
  "Prepare pasted English lesson text for a consistent Persian translation: returns the text with translation rules and the matching glossary terms. Use for pages that need login. آماده‌سازی متن برای ترجمه‌ی فارسی.",
  { text: z.string().min(1).max(60000) },
  async ({ text: t }) => {
    const terms = termsInText(t);
    return text(`${t}\n\n---\n${TRANSLATE_RULES}\n\nواژه‌نامه‌ی این متن:\n${glossaryLines(terms) || "- (اصطلاحی از واژه‌نامه پیدا نشد)"}`);
  },
);

// 5. Explain a term
server.tool(
  "explain_term",
  "Explain an AI or certification term in simple Persian with its standard translation. توضیح ساده‌ی یک اصطلاح فنی.",
  { term: z.string().min(1).describe("English or Persian, e.g. Embedding, RAG, بیش‌برازش") },
  async ({ term }) => {
    const e = lookupTerm(term);
    const ask =
      "\n\nبرای مدل: این اصطلاح را برای یک مبتدی فارسی‌زبان توضیح بده: یک تعریف یک‌خطی، یک مثال از زندگی روزمره، اینکه در آزمون‌ها معمولاً چطور پرسیده می‌شود، و یک اشتباه رایج.";
    if (!e) return text(`«${term}» در واژه‌نامه نیست.${ask}\nاگر اصطلاح مهمی است، با یک Pull Request به data/glossary.fa.json اضافه‌اش کن.`);
    return text(`## ${e.fa} (${e.en})\n${e.explain}${ask}`);
  },
);

// 6. Search the glossary
server.tool(
  "search_glossary",
  "Search the Persian AI glossary (about 160 terms). جست‌وجو در واژه‌نامه.",
  { query: z.string().default("").describe("empty = list everything") },
  async ({ query }) => {
    const q = query.trim().toLowerCase();
    const hits = q ? GLOSSARY.filter((e) => e.en.toLowerCase().includes(q) || e.fa.includes(query.trim()) || e.explain.includes(query.trim())) : GLOSSARY;
    if (!hits.length) return text("چیزی پیدا نشد.");
    return text(hits.map((e) => `- **${e.en}** = ${e.fa}: ${e.explain}`).join("\n"));
  },
);

// 7. Practice quiz
server.tool(
  "practice_quiz",
  "Build a Persian practice quiz from a lesson (text or approved URL), in the style of certification exams. For self-study only, never during a real exam. آزمون تمرینی فارسی از روی درس.",
  {
    text: z.string().optional().describe("lesson text; or give url"),
    url: z.string().url().optional(),
    count: z.number().int().min(3).max(30).default(10),
    style: z.enum(["multiple_choice", "true_false", "mixed"]).default("multiple_choice"),
  },
  async ({ text: t, url, count, style }) => {
    let source = t;
    if (!source && url) {
      const chk = checkUrl(url);
      if (!chk.ok) return fail(chk.reason);
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
        source = htmlToText(await res.text()).text.slice(0, 20000);
      } catch (e) {
        return fail("خواندن صفحه نشد (" + (e.cause?.code || e.message) + "). اگر سایت از اینترنت شما باز نمی‌شود، متن درس را کپی کن و به prepare_translation بده.");
      }
    }
    if (!source) return fail("متن درس یا url لازم است.");
    const terms = termsInText(source, 25);
    return text(
      `${source}\n\n---\nبرای مدل: از روی متن بالا ${count} سؤال ${style === "true_false" ? "درست/نادرست" : style === "mixed" ? "ترکیبی (چندگزینه‌ای و درست/نادرست)" : "چهارگزینه‌ای"} به فارسی بساز، شبیه سؤال‌های آزمون‌های مدرک هوش مصنوعی.\n` +
        `- اصطلاح فنی را به شکل «فارسی (English)» بنویس تا کاربر با کلمه‌ی انگلیسی آزمون اصلی هم آشنا شود.\n` +
        `- اول همه‌ی سؤال‌ها را بده و جواب‌ها را نگه دار. وقتی کاربر جواب داد، جواب درست و دلیلش را بگو.\n` +
        `- آخر کار نمره بده و بگو کدام بخش درس را دوباره بخواند.\n\nواژه‌نامه:\n${glossaryLines(terms) || "-"}\n\n${EXAM_NOTE}`,
    );
  },
);

// 8. About + video tutorial
server.tool(
  "about",
  "About hamyar-amoozesh, the approved sites and the Persian video tutorial. درباره‌ی همیار آموزش و آموزش ویدیویی.",
  {},
  async () =>
    text(
      `همیار آموزش (hamyar-amoozesh) نسخه‌ی ${VERSION}\nکمک می‌کند هر فارسی‌زبانی، حتی با انگلیسی ضعیف، هوش مصنوعی یاد بگیرد و برای مدرک آماده شود.\n\n` +
        `آموزش ویدیویی کامل در یوتیوب: ${YOUTUBE_CHANNEL}\nکد: https://github.com/codedast/hamyar-amoozesh\n\n` +
        `سایت‌های منتخب:\n${SITES.allowed.map((s) => "- " + s.name + " (" + s.domain + ")").join("\n")}\n\n${EXAM_NOTE}`,
    ),
);

await server.connect(new StdioServerTransport());
