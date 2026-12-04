# AnkSetu 2.0 — Modern React + Vite + TypeScript Architecture

AnkSetu 2.0 replaces the legacy single-file `index.html` monolith with a clean, modular **React 18 + Vite + TypeScript + Tailwind CSS + Radix UI + Recharts + Lucide** web application while preserving the live Vercel serverless MoSPI API backend (`api/data.js`) and the `patches_by_rana2hin/` auto-apply GitHub Actions workflow.

---

## 1. Project Structure

```text
mospi/
├── index.html                          Clean Vite HTML entry point
├── package.json                        React 18, Vite 5, TypeScript, Tailwind, Radix UI, Recharts, Lucide
├── vercel.json                         Vite build + /data.json -> /api/data rewrite
├── api/
│   ├── package.json                    {"type": "commonjs"} so api/data.js runs cleanly on Vercel
│   └── data.js                         Live MoSPI API serverless function (CPI, WPI, IIP, GDP, PLFS, Peers)
├── public/
│   └── fetch.html                      Live MoSPI API status page (/fetch.html)
├── src/
│   ├── main.tsx                        React root entry
│   ├── App.tsx                         Top-level navigation, bilingual EN/HI & Light/Dark state
│   ├── index.css                       Tailwind directives + Noto Sans / Noto Sans Mono rules
│   ├── components/
│   │   ├── ui.tsx                      Accessible UI kit (Card, Badge, Button, RadixTabs, RadixSlider)
│   │   └── Layout.tsx                  Institutional Gov/Fintech wide desktop rail + mobile bottom nav
│   ├── hooks/
│   │   └── useMospiLive.ts             Live /data.json polling (every 5 min) + snapshot fallback
│   ├── data/
│   │   ├── mospiSnapshot.ts            Verified MoSPI snapshot (CPI, WPI, GDP, IIP, PLFS, 36 States, 23 NIC)
│   │   └── valueStudy.ts               Audited 4-Sector / 20-Company 2014-2026 Value Study (₹340.29 Cr/yr)
│   └── pages/
│       ├── HomePage.tsx                Command Center (5 live KPIs, Hero Value Spotlight, State & CPI charts)
│       ├── ValueStudyPage.tsx          4-Sector Studio (5-stage Recharts, VIF, Clark-West, 12Q holdout, CFO Simulator)
│       ├── StatesPage.tsx              36 States/UTs Explorer (CPI, LFPR, Female LFPR, WPR + Recharts rankings)
│       ├── IndustryPage.tsx            GVA 8 industries, IIP 23 NIC groups & WPI major groups
│       ├── AskAndCheckPage.tsx         Unified EN/Hindi Smart Q&A + Official Data Fact-Checker
│       └── ToolsPage.tsx               My Prices Calculator, ARIMA Outlook Fan Chart & Official Sources
├── .github/workflows/
│   └── auto-apply-patches.yml          Auto-applies patches uploaded to patches_by_rana2hin/
└── patches_by_rana2hin/                Patch drop folder + applied/ archive
```

## 2. Local Development & Vercel Deployment

```bash
npm install
npm run dev      # local Vite dev server
npm run build    # TypeScript check + production Vite bundle in dist/
```

Vercel automatically runs `npm run build`, serves `dist/`, and mounts `api/data.js` at `/data.json`.
