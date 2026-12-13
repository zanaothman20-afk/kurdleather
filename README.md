# KurdLeather — پلاتفۆرمی فرۆشگای چەرم + سیستەمی کۆگا (WMS/ERP)

پڕۆژەیەکی تەواو ئامادە بۆ بەکارهێنان (Production-Ready) کە لە فایلە تاقیکارییەکەی `kurdleather_(1).html`ـەوە گۆڕدراوە بۆ سیستەمێکی تەواوی Full-Stack بە **Next.js 16 + TypeScript + PostgreSQL + Prisma + Tailwind CSS v4**.

---

## تایبەتمەندییە سەرەکییەکان

- **فرۆشگای خێرا و SEO-Friendly (RTL / سۆرانی):**
  - پەڕەی سەرەکی، فلتەری زیرەک لە ڕێگەی URL، پەڕەی تایبەتی هەر بەرهەمێک (`/products/[slug]`) بە JSON-LD، `sitemap.xml` و `robots.txt`.
  - کۆگای ڕاستەقینە بەپێی **ڕەنگ × قەبارە (Variant-Level Stock)** — نەک تەنها ژمارەی گشتی کاڵا.
  - کڕینی خێرای یەک-پەڕە (COD) بە نرخی گەیاندنی جیاواز بۆ هەر شارێک و پشتڕاستکردنەوە بە کۆدی ٦ ژمارەیی OTP (واتسئەپ).
  - پەڕەی بەدواداچوونی داواکاری (`/order`).
- **پانێڵی ئەدمینی پارێزراو (`/admin`):**
  - چوونەژوورەوە بە ئیمەیڵ و وشەی نهێنی (`bcryptjs` + `httpOnly` JWT cookie) و ڕۆڵی `ADMIN` / `STAFF`.
  - **داواکاری و بارکۆد (WMS):** پشتگیری سکانەری USB بارکۆد بۆ پشکنینی ڕەنگ و قەبارە پێش ناردن.
  - **ستیکەری گەیاندن (100×150mm):** چاپی ڕاستەوخۆ بە بارکۆدی ڕاستەقینەی Code128 (`bwip-js`).
  - **کۆگا و بەرهەمەکان:** زیادکردن/دەستکاری بەرهەم و جۆرەکان، بارکردنی ڕاستەقینەی وێنە و ڤیدیۆ (بۆ Cloudflare R2/S3 یان دیسکی ناوخۆیی).
  - **ژمێریاری و بیڵی کڕین:** حیسابکردنی ئۆتۆماتیکی تێکڕای تێچوو (Weighted Average Cost) و قازانجی ڕاستەقینە.
  - **ئاماری ڕاستەقینە:** داهات، COGS، قازانجی سەرەتایی، سەرچاوەی سۆشیال میدیا و پڕفرۆشترین کاڵاکان.

---

## کارپێکردن لەسەر کۆمپیوتەری خۆت (Local Development)

### پێداویستییەکان
- Node.js 22+
- Docker Desktop (بۆ PostgreSQL)

### هەنگاوەکان
```bash
# ١. دابەزاندنی پاکێجەکان
npm install

# ٢. کارپێکردنی داتابەیسی PostgreSQL
docker compose up -d db

# ٣. دروستکردنی فایلی .env و گۆڕینی AUTH_SECRET و OTP_SECRET و SEED_ADMIN_PASSWORD
cp .env.example .env

# ٤. دروستکردنی خشتەکانی داتابەیس و تۆمارکردنی داتای سەرەتایی (٨ بەرهەم + ئەدمین)
npm run db:push
npm run db:seed

# ٥. کارپێکردنی پڕۆژە
npm run dev
```

پاشان بیکەرەوە:
- **فرۆشگا:** `http://localhost:3000`
- **پانێڵی ئەدمین:** `http://localhost:3000/admin` (ئیمەیڵ و وشەی نهێنی ناو `.env`)

> **تێبینی بۆ OTP لە کاتی تاقیکردنەوەدا:** کاتێک `OTP_PROVIDER="console"` بێت، کۆدی ٦ ژمارەییەکە لە تێرمیناڵی سێرڤەرەکەدا دەردەکەوێت (`[OTP] +964... → 123456`).

---

## بڵاوکردنەوە بۆ بەکارهێنانی ڕاستەقینە (Production Deployment)

### ڕێگای ١: Docker Compose لەسەر VPS (پێشنیارکراو: Hetzner / DigitalOcean + Coolify)
```bash
# لەسەر سێرڤەرەکەت دوای ڕێکخستنی .env
docker compose --profile prod up -d --build
docker compose --profile prod exec app npx prisma db push
docker compose --profile prod exec app npm run db:seed
```
پاشان Cloudflare یان Caddy/Nginx ببەستە بە پۆرتی `3000` بۆ SSL (HTTPS).

### ڕێگای ٢: Vercel + Neon Postgres + Cloudflare R2
1. داتابەیسێکی بەخۆڕایی لە [Neon](https://neon.tech) یان [Supabase](https://supabase.com) دروست بکە و `DATABASE_URL` کۆپی بکە.
2. بەکێتێک لە **Cloudflare R2** دروست بکە بۆ وێنە و ڤیدیۆکان (`S3_*` لە `.env`).
3. پڕۆژەکە بڵاو بکەرەوە لە **Vercel** و Environment Variableـەکانی `.env.example` دابنێ.

### بەستنەوەی WhatsApp Cloud API بۆ ناردنی OTP
1. لە [Meta for Developers](https://developers.facebook.com) ئەپێکی WhatsApp Business دروست بکە.
2. Templateـێکی جۆری **Authentication** دروست بکە (ناوی بنێ `otp_code`).
3. لە `.env` دابنێ:
   - `OTP_PROVIDER="whatsapp"`
   - `WHATSAPP_TOKEN="..."`
   - `WHATSAPP_PHONE_NUMBER_ID="..."`
