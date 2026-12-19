# Syed Muhammad Ghazi — Next.js Portfolio (Cloudflare Pages + D1 + R2)

## Local Run
```bash
npm install
npm run dev
```

## Deploy to Cloudflare Pages
- Framework preset: **Next.js (Static HTML Export)**
- Build command: `npm run build`
- Build output directory: `out`

## Bind D1 & R2
1. Create D1 database (`portfolio-db`) and run `cloudflare-d1-schema.sql`.
2. Create R2 bucket (`portfolio-docs`).
3. Pages Project → **Settings → Functions → D1 database bindings**: variable `DB` → `portfolio-db`.
4. Pages Project → **Settings → Functions → R2 bucket bindings**: variable `DOCS` → `portfolio-docs`.
