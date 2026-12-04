# Pull Request: AnkSetu 2.0 — Modern React/Vite/TypeScript Redesign, Live WPI API & 4-Sector MoSPI Business Value Studio

## 1. Executive Summary

This Pull Request upgrades **AnkSetu** from a single-file 295 KB monolithic `index.html` into a modern, modular **React 18 + Vite 5 + TypeScript + Tailwind CSS + Radix UI + Recharts** application while preserving 100% of the live MoSPI serverless API (`api/data.js`), bilingual English/Hindi support, Light/Dark mode, and strict *Official Release vs. Research Model* governance principles.

In addition to the architectural and visual redesign, this PR adds two major functional pillars:
1. **Live Wholesale Price Index (WPI)** integration (`wpiBlock()` in `api/data.js`, `Home` KPI tile, `Industry` WPI breakdown, `Ask` Q&A, `Check` fact-checker, and `/fetch.html` health rows).
2. **MoSPI Official Statistics Business Value Studio (`ValueStudyPage`)** integrating the complete, audited **4-sector / 20-company (2014–2026 full-parity)** econometric research study with interactive Recharts visualizations, Clark–West & 3-tier VIF diagnostics, live `Q1 FY2026-27` forecasts, and an interactive Radix UI CFO & Monte Carlo simulator.

---

## 2. Audited 4-Sector Research Results Embedded (`src/data/valueStudy.ts`)

All figures come deterministically from the finalized 2014–2026 Master Packages (**zero holdout imputation; ₹18,00,000 MoSPI project grant strictly excluded from corporate CBA**):

| Sector (5 Companies Each) | Panel Rows (2014–26) | Clark–West Significant Goals | Layer 1 Annual Error Cut | Layer 2 Annual Potential Value | 3-Year Holdout Value | Monte Carlo 90% Band (`P5–P95`) |
| :--- | ---: | :---: | ---: | ---: | ---: | ---: |
| **Sector 1: FMCG** | 245 | 2 / 3 | ₹529.72 Cr/yr | **₹17.69 Cr/yr** | ₹53.07 Cr | ₹15.12–₹22.21 Cr/yr |
| **Sector 2: Consumer Durables** | 245 | 3 / 3 | ₹442.16 Cr/yr | **₹15.74 Cr/yr** | ₹47.23 Cr | ₹13.35–₹19.83 Cr/yr |
| **Sector 3: Automobile** | 250 | 3 / 3 | ₹5,484.76 Cr/yr | **₹167.98 Cr/yr** | ₹503.94 Cr | ₹142.01–₹214.78 Cr/yr |
| **Sector 4: Banking** | 250 | 3 / 3 | ₹6,466.84 Cr/yr* | **₹138.88 Cr/yr** | ₹416.65 Cr | ₹117.73–₹175.42 Cr/yr |
| **4-Sector Grand Total (20 Firms)** | **990** | **11 / 12 (91.7%)** | **₹12,923.48 Cr/yr*** | **₹340.29 Cr/yr** | **₹1,020.89 Cr** | **₹288.21–₹432.24 Cr/yr** |

*\*Banking Layer 1 additionally includes `₹8,546.53 Cr` in avoided Gross NPA loan-book mis-forecast volume.*

---

## 3. Architectural & Feature Changes

### Frontend Modernization (`src/`)
- **Design System & App Shell (`src/components/Layout.tsx`, `src/components/ui.tsx`):** Replaced the 640px mobile-only column with a wide, responsive Institutional Gov/Fintech layout (desktop sidebar rail + mobile 6-tab bottom bar, Radix UI Tabs & Sliders, Tailwind CSS Light/Dark themes, Noto Sans / Noto Sans Devanagari / Noto Sans Mono).
- **Command Center (`src/pages/HomePage.tsx`):** 5 live MoSPI KPI cards (CPI, WPI, GDP, IIP, Unemployment) + Featured 4-Sector Business Value Spotlight Hero with interactive Recharts sector chart + State snapshot + CPI Top Movers chart.
- **Business Value Studio (`src/pages/ValueStudyPage.tsx`):** Interactive sector/goal/company drill-downs, Recharts 5-stage RMSE progression (`M1 → Raw OLS → All-Macro OLS → Full Ridge → FWL Partial Ridge`), 3-tier VIF table, Clark–West proof badges, Recharts 12-quarter rolling holdout trajectories for all 20 companies, Live `Q1 FY2026-27` tracker, interactive Radix UI CFO Simulator (`k₁/k₂/k₃`), and 1-click CSV audit export.
- **Upgraded Macro Screens (`StatesPage.tsx`, `IndustryPage.tsx`, `AskAndCheckPage.tsx`, `ToolsPage.tsx`):** Recharts rankings for 36 states/UTs, GVA 8 industries, IIP 23 NIC groups, WPI 3 major groups, unified EN/Hindi Ask + Fact-Check hub, My Prices household calculator, and ARIMA FY27–FY31 fan chart.

### Backend & Deployment (`api/`, `vercel.json`)
- Added `wpiBlock()` in `api/data.js` (independent `Promise.allSettled` isolation, top-level `source`, `asOf`, `rel`, `url`, `period`, `data`).
- Added `api/package.json` (`{"type": "commonjs"}`) so `api/data.js` runs seamlessly alongside Vite's ESM frontend on Vercel.
- Updated `vercel.json` to run `npm run build`, serve `dist/`, keep `/data.json -> /api/data`, and preserve `/fetch.html`.

### Documentation & Repository Hygiene
- Added full module-by-module developer documentation in `CODE_DOCUMENTATION.md`, repo `README.md`, and `.github/PULL_REQUEST_TEMPLATE.md`.
- Preserved `.github/workflows/auto-apply-patches.yml` and `patches_by_rana2hin/` intact.

---

## 4. Verification Performed

- [x] `tsc --noEmit && vite build` passed cleanly (`0` TypeScript or bundler errors).
- [x] `node -e "require('./api/data.js')"` verified CommonJS serverless compatibility.
- [x] Live `/data.json` polling hook (`useMospiLive.ts`) verified with graceful snapshot fallback.
- [x] Bilingual (`EN` / `हिंदी`) and Light/Dark modes verified across all 6 screens.
- [x] All 4-sector econometric and valuation numbers cross-audited against finalized 2014–2026 JSONs (`0` discrepancies; `0` project-grant cost in CBA).
