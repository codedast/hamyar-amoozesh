<div dir="rtl">

# همیار آموزش 🎓

**هوش مصنوعی یاد بگیر و مدرک بگیر، حتی اگر انگلیسی‌ات خوب نیست.**

همیار آموزش (`hamyar-amoozesh`) یک سرور **MCP** است. آن را به دستیار هوش مصنوعی‌ای که همین الان داری وصل می‌کنی (**Claude Code**، **OpenCode**، **Codex** یا **DeepSeek**) و بعد:

- درس‌های سایت‌های آموزشی رسمی (اوراکل، گوگل، مایکروسافت، آمازون، انتروپیک، دیتابریکس و...) را برایت می‌خواند،
- با یک واژه‌نامه‌ی ثابت، به فارسی روان ترجمه می‌شوند،
- اصطلاح‌های فنی را ساده و با مثال توضیح می‌دهد،
- برایت برنامه‌ی مطالعه‌ی روزبه‌روز می‌چیند،
- و از روی هر درس، آزمون تمرینی فارسی می‌سازد.

هدف ساده است: **همه شروع کنند به یادگیری هوش مصنوعی.**

---

## 🎬 آموزش ویدیویی

آموزش کامل نصب و استفاده، به‌علاوه‌ی معرفی همه‌ی مدرک‌های رایگان و پولی هوش مصنوعی، در یوتیوب:

### ▶️ [تماشا در یوتیوب](https://www.youtube.com/channel/UCLKX2zF8_iIRzKH6mKyjuyA)

<!-- VIDEO_LINK: وقتی ویدیو منتشر شد، لینک مستقیمش اینجا قرار می‌گیرد -->

ویدیوهای کوتاه‌تر هم در اینستاگرام: [@mehrzero](https://instagram.com/mehrzero)

---

## 📜 مدرک‌ها: رایگان و پولی

| شرکت | مدرک | آموزش | آزمون |
|---|---|---|---|
| Oracle | OCI AI Foundations Associate | رایگان | رایگان |
| Oracle | Agentic AI Foundations Associate | رایگان | رایگان |
| Google | Gemini Certified Educator / Faculty / Student | رایگان | رایگان |
| Databricks | Generative AI Fundamentals (بج) | رایگان | رایگان |
| IBM | SkillsBuild AI Fundamentals (بج) | رایگان | رایگان |
| Anthropic | گواهی دوره‌های Anthropic Academy | رایگان | رایگان |
| AWS | AWS Certified AI Practitioner | رایگان | ‎$100 |
| Microsoft | Azure AI Fundamentals | رایگان | حدود ‎$99 |
| Anthropic | Claude Certified Architect, Foundations | رایگان | حدود ‎$99 |
| NVIDIA | NCA Generative AI LLMs | بخشی رایگان | ‎$125 |
| Databricks | Generative AI Engineer Associate | رایگان | ‎$200 |

> ⚠️ قیمت‌ها عوض می‌شوند. قبل از پرداخت یا رزرو آزمون، حتماً در سایت رسمی چک کن. فهرست کامل با لینک ثبت‌نام در [`data/certs.json`](data/certs.json) است.

---

## ⚙️ نصب

پیش‌نیاز: [Node.js](https://nodejs.org) نسخه‌ی ۱۸ یا بالاتر.

</div>

```bash
git clone https://github.com/codedast/hamyar-amoozesh.git
cd hamyar-amoozesh
npm install
```

<div dir="rtl">

بعد، بسته به ابزاری که داری، یکی از این‌ها را انجام بده. به جای `/path/to` آدرس پوشه‌ی دانلودشده را بگذار.

### Claude Code

</div>

```bash
claude mcp add hamyar-amoozesh -- node /path/to/hamyar-amoozesh/src/index.js
```

<div dir="rtl">

### OpenCode

در فایل `opencode.json`:

</div>

```json
{
  "mcp": {
    "hamyar-amoozesh": {
      "type": "local",
      "command": ["node", "/path/to/hamyar-amoozesh/src/index.js"],
      "enabled": true
    }
  }
}
```

<div dir="rtl">

### Codex

در فایل `~/.codex/config.toml`:

</div>

```toml
[mcp_servers.hamyar-amoozesh]
command = "node"
args = ["/path/to/hamyar-amoozesh/src/index.js"]
```

<div dir="rtl">

### DeepSeek

DeepSeek خودش یک مدل است، نه برنامه. برای استفاده با MCP، آن را به یکی از ابزارهای بالا وصل کن. مثلاً در OpenCode مدل `deepseek` را انتخاب کن و همیار آموزش را مثل بالا اضافه کن. ترجمه را همان مدلی انجام می‌دهد که انتخاب کرده‌ای.

### Claude Desktop و ابزارهای دیگر

هر برنامه‌ای که MCP را پشتیبانی می‌کند، با همین دستور کار می‌کند:

</div>

```json
{
  "mcpServers": {
    "hamyar-amoozesh": {
      "command": "node",
      "args": ["/path/to/hamyar-amoozesh/src/index.js"]
    }
  }
}
```

<div dir="rtl">

---

## 💬 چطور استفاده کنم؟

بعد از نصب، کافی است به زبان خودت از دستیار بخواهی:

- «مدرک‌های رایگان هوش مصنوعی رو نشونم بده.»
- «برای مدرک اوراکل یه برنامه‌ی ۷ روزه بچین، روزی یک ساعت.»
- «این درس رو برام ترجمه کن: (لینک درس)»
- «Embedding یعنی چی؟ ساده توضیح بده.»
- «از همین درس ۱۰ تا سؤال تمرینی بساز.»

### ابزارها

| ابزار | کار |
|---|---|
| `list_certifications` | فهرست مدرک‌های رایگان و پولی با قیمت و لینک |
| `study_plan` | برنامه‌ی مطالعه‌ی روزبه‌روز برای یک مدرک |
| `fetch_lesson` | خواندن درس از سایت‌های منتخب و آماده‌سازی برای ترجمه |
| `prepare_translation` | آماده‌سازی متنی که خودت کپی کرده‌ای (برای صفحه‌هایی که لاگین می‌خواهند) |
| `explain_term` | توضیح ساده‌ی یک اصطلاح فنی |
| `search_glossary` | جست‌وجو در واژه‌نامه‌ی حدود ۱۶۰ اصطلاح |
| `practice_quiz` | ساختن آزمون تمرینی فارسی از روی درس |
| `about` | درباره‌ی پروژه و لینک آموزش ویدیویی |

### چطور کار می‌کند؟

همیار آموزش خودش ترجمه نمی‌کند و به هیچ مدلی وصل نمی‌شود. متن درس را تمیز می‌کند، واژه‌نامه و قانون‌های ترجمه را کنارش می‌گذارد و به دستیار تو می‌دهد. ترجمه را همان مدلی انجام می‌دهد که خودت انتخاب کرده‌ای. برای همین **کلید API جدا و هزینه‌ی اضافه لازم نیست.**

صفحه‌هایی که لاگین می‌خواهند (مثل بیشتر دوره‌های داخل MyLearn یا Skill Builder) خوانده نمی‌شوند. متن درس را کپی کن و بگو «این رو ترجمه کن». ابزار `prepare_translation` همان کار را انجام می‌دهد.

---

## 🚫 استفاده‌ی درست: فقط برای یادگیری

همیار آموزش برای **یادگیری، تمرین و آزمون آزمایشی** ساخته شده، **نه آزمون اصلی.**

- آزمون‌های نظارت‌شده (مثل AWS، Microsoft، Oracle و Anthropic) با دوربین زیر نظرند. استفاده از هر ابزار کمکی، حتی مترجم، می‌تواند **مدرک را باطل کند** و حسابت را ببندد.
- سایت‌های برگزارکننده‌ی آزمون (مثل Pearson VUE و Kryterion) در این ابزار عمداً مسدودند.
- مدرک برای این است که سطح دانش خودت را بسنجی و جایی که لازم شد، توانایی‌ات را ثابت کنی. اگر با تقلب بگیری‌اش، هیچ‌کدام از این دو اتفاق نمی‌افتد.

بیشتر بخوان: [`docs/USAGE.fa.md`](docs/USAGE.fa.md)

---

## 🤝 همکاری

خوشحال می‌شویم کمک کنی:

- **سایت آموزشی تازه:** به [`data/sites.json`](data/sites.json) اضافه کن.
- **اصطلاح تازه یا ترجمه‌ی بهتر:** [`data/glossary.fa.json`](data/glossary.fa.json)
- **مدرک تازه یا قیمت به‌روز:** [`data/certs.json`](data/certs.json). تاریخ بررسی را در `checked` بنویس.

یک Pull Request بفرست یا Issue باز کن.

</div>

```bash
npm test
```

---

## English

**hamyar-amoozesh** ("learning assistant" in Persian) is an MCP server that helps Persian speakers learn AI and prepare for AI certifications, even with limited English.

Connect it to Claude Code, OpenCode, Codex, Claude Desktop or any MCP client (with any model, including DeepSeek). It:

- reads lessons from an allowlist of official learning sites and cleans them into text,
- adds a consistent English-Persian glossary (about 160 terms) and translation rules, so your own model produces a clear, consistent Persian translation,
- explains technical terms simply,
- builds day-by-day study plans for free and paid certifications,
- generates Persian practice quizzes from any lesson.

The server never calls a model and needs no API key. Exam delivery and proctoring sites are blocked on purpose: this tool is for learning and practice, never for a live exam.

📺 Video tutorial (Persian): https://www.youtube.com/channel/UCLKX2zF8_iIRzKH6mKyjuyA

Install: `npm install`, then register `node src/index.js` as a stdio MCP server in your client (see the examples above).

License: MIT.
