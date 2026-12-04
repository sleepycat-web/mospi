# AnkSetu 2.0 — Complete Code & Architecture Documentation

This manual documents every module, component, hook, data schema, serverless API block, and deployment rule in **AnkSetu 2.0** (`rana2hin/mospi`).

---

## 1. System Architecture & Tech Stack

AnkSetu 2.0 is a **React 18 + Vite 5 + TypeScript 5.6** single-page analytics application backed by a **Vercel Node.js Serverless Function** (`api/data.js`).

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | React 18.3 + TypeScript 5.6 | Modular, type-checked component architecture |
| **Build Tool** | Vite 5.4 (`npm run build`) | Fast HMR locally; optimized production bundle in `dist/` |
| **Styling** | Tailwind CSS 3.4 + `clsx` + `tailwind-merge` | Institutional Gov/Fintech design system (`gov-navy`, `gov-blue`, `gov-saffron`, `gov-emerald`) with class-based Dark Mode |
| **Accessible UI Primitives** | Radix UI (`@radix-ui/react-tabs`, `@radix-ui/react-slider`) | Keyboard-accessible tabs and continuous CFO simulator sliders |
| **Charts** | Recharts 2.13 (`BarChart`, `LineChart`, `AreaChart`) | Responsive, interactive charts with hover tooltips & dynamic theming |
| **Icons** | Lucide React 0.460 | Crisp inline SVG iconography |
| **Live Data Backend** | Node.js Serverless (`api/data.js` + `api/package.json`) | Fetches live official MoSPI API data with legacy TLS compatibility |
| **Hosting & Routing** | Vercel (`vercel.json`) | Builds `dist/`, rewrites `/data.json -> /api/data`, serves `/fetch.html` & SPA routes |

---

## 2. Backend Documentation (`api/data.js` & `api/package.json`)

- **Why `api/package.json` exists:** Root `package.json` uses `"type": "module"` for Vite/ESM, while `api/data.js` uses CommonJS (`require('https')`, `module.exports`). Placing `{"type": "commonjs"}` inside `api/package.json` guarantees Vercel and Node load `api/data.js` cleanly without ESM/CJS conflicts.
- **Legacy TLS Agent:** `api.mospi.gov.in` requires legacy TLS renegotiation. `api/data.js` configures an `https.Agent` with `crypto.constants.SSL_OP_LEGACY_SERVER_CONNECT` while keeping SSL certificate verification enabled.
- **Resilient Fetch Helpers:**
  - `getJSON(url, timeoutMs)`: Streams JSON up to an 8 MB safety ceiling.
  - `getRetry(url)`: Retries transient network errors/timeouts up to 3 attempts (never retries HTTP 4xx).
  - `get(path, params, maxPages)`: Paginates MoSPI API responses in parallel after fetching page 1.
- **Independent Data Blocks (`build()`):** Executes `Promise.allSettled([cpiBlock(), iipBlock(), gdpBlock(), plfsBlock(), plfsqBlock(), wpiBlock()])` so a failure in one MoSPI endpoint never blocks the others:
  - `cpiBlock()`: Headline All/Rural/Urban CPI, Food Inflation, 12 divisions, 36 states/UTs, top/bottom 5 items.
  - `wpiBlock()`: Live Wholesale Price Index (`wpi/getWpiData`) returning top-level `source: 'api'`, `asOf`, `rel`, `url`, `period`, `headline`, `index`, and 3 major groups (`Primary articles`, `Fuel and power`, `Manufactured products`).
  - `iipBlock()`: Overall IIP, 3 sectors, 6 use-based categories, and 23 NIC manufacturing groups.
  - `gdpBlock()`: Quarterly real GDP, GVA, nominal GDP, 3 broad sectors, and 8 GVA industries.
  - `plfsBlock()` / `plfsqBlock()`: Monthly national PLFS (UR, LFPR, WPR) + quarterly 22-state bulletin.
  - `peersFrom(cpi, plfsq)`: Recomputes k-means state peer clusters dynamically from live state tables.
- **Cache Policy:** Sends `Cache-Control: no-store, max-age=0` so every load or 5-minute poll retrieves fresh official data.

---

## 3. Frontend Data & State Layer (`src/hooks/` & `src/data/`)

### `src/hooks/useMospiLive.ts`
- Initializes React state with a deep clone of `MOSPI_SNAPSHOT` for instant zero-blank first render.
- Fetches `/data.json` on mount (8-second `AbortController` timeout) and polls every 5 minutes.
- Overlays each valid live block (`CPI`, `WPI`, `GDP`, `IIP`, `PLFS`) onto the snapshot and exposes `meta: { status: 'loading' | 'live' | 'snapshot', applied: string[], generated: string | null }`.

### `src/data/mospiSnapshot.ts`
- Verified fallback snapshot preserving 100% of MoSPI's official tables: `PD` (period metadata), `SNAP`, `SRC` (release links & dates), `DATA` (`cpi`, `wpi`, `gdp`, `iip`, `plfs`), `STATES` (36 states/UTs), `CPI_ST`, `LFPR_ST`, `LFPRF_ST`, `WPR_ST`, `INDUSTRY` (`gva`, `iip`, `iipTotal`), `OUTLOOK` (ARIMA FY27–FY31), `UPCOMING`, and `EXAMPLE` household budget.

### `src/data/valueStudy.ts`
- Deterministic export compiled from the four audited 2014–2026 MoSPI Master Packages (**FMCG, Consumer Durables, Automobile, Banking — 20 listed companies, 720 rolling holdout forecasts**):
  - `VALUE_STUDY.meta`: Grand totals (`detYr: 340.29`, `det3Yr: 1020.89`, `p5Yr: 288.21`, `p95Yr: 432.24`, `l1Yr: 12923.48`, `l1Gnpa: 8546.53`, `sig: 11`, `models: 12`).
  - `VALUE_STUDY.sectors[]`: Each sector object contains:
    - `id`, `en`, `hi`, `isBank`, `rows` (`245` or `250`), `l1Yr`, `l1Gnpa`, `detYr`, `det3Yr`, `p5`, `p50`, `p95`, `ch` (3 channel names), `kb` (base `k₁, k₂, k₃`), `kr` (triangular `[min, max]` bounds).
    - `goals[]`: 3 goals per sector with `m1r`/`m2r`, `rg`, `m1m`/`m2m`, `mg`, `m1mp`/`m2mp`, `m1wp`/`m2wp`, `r21`/`r22`, `cwt`/`cwp` (Clark–West 2007), `wr`/`wm`, `st` (5-stage RMSE array `[M1, Raw OLS, All-Macro OLS, Full Ridge, FWL Partial Ridge]`), `z2`/`vr`/`vj`/`vo` (3-tier VIFs), and `ents[]` (5 entities with holdout arrays `q`, `a`, `p1`, `p2` and live `Q1 FY2026-27` `la`/`l1`/`l2`).
    - `val[]`: Per-entity Layer 1 observed error cuts (`l1a`, `l1b`, `l1c`) and Layer 2 annual/3-year deterministic values.

---

## 4. UI Components & Pages (`src/components/` & `src/pages/`)

### `src/components/ui.tsx`
- Reusable, accessible UI primitives styled with Tailwind + `tailwind-merge`:
  - `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`
  - `Badge` (`default`, `good`, `bad`, `accent`, `outline`)
  - `Button` (`primary`, `accent`, `secondary`, `ghost` × `sm`, `md`)
  - `RadixSlider`: Accessible Radix UI range slider displaying live percentage values and `[min, max]` bounds.
  - `RadixTabs`, `RadixTabsList`, `RadixTabsTrigger`, `RadixTabsContent`: Accessible Radix UI tab controls.

### `src/components/Layout.tsx`
- Responsive executive App Shell:
  - Sticky `gov-navy` header with AnkSetu 2.0 brand mark, live MoSPI API status pill (linking to `/fetch.html`), bilingual `EN / हिंदी` toggle (`localStorage: anksetu-lang`), and Light/Dark toggle (`localStorage: anksetu-theme`).
  - Desktop left navigation rail (`w-60`, hidden below `lg`) with active state highlighting and `₹340 Cr` Value Study badge.
  - Mobile 6-column fixed bottom navigation bar (`lg:hidden`).

### Pages (`src/pages/`)
1. **`HomePage.tsx` (Command Center):** 5 live macro KPI cards (CPI, WPI, GDP, IIP, Unemployment) with semantic green/red direction badges, the **4-Sector MoSPI Business Value Spotlight Hero** (with embedded Recharts horizontal sector bar chart and 1-click sector jump buttons), interactive State/All-India snapshot, and Top CPI Price Movers bar chart.
2. **`ValueStudyPage.tsx` (Business Value Studio):**
   - 4-sector KPI strip + interactive Radix UI sector tabs + master scorecard table.
   - **5-Stage Econometric Progression:** Recharts horizontal bar chart comparing `M1` through `FWL Partial Ridge (M2)` with Clark–West significance badge (`t`, `p`).
   - **3-Tier VIF Audit Table:** `Raw`, `Joint (X₁+Z₂)`, and `Post-FWL (Z̃₂)` VIFs plus MAPE/WAPE.
   - **12-Quarter Rolling Holdout & Live `Q1 FY2026-27`:** Recharts multi-line trajectory chart (`Actual` vs. `M1` vs. `M2`) for any selected company + clickable company scorecard.
   - **Interactive Two-Layer CFO & Monte Carlo Simulator:** Keeps Layer 1 fixed; recalculates Layer 2 in real time via `4 × l1a × k1 + (isBank ? l1b × k2 : 4 × l1b × k2) + 4 × l1c × k3` across Radix UI sliders (`Conservative`, `Base`, `Optimistic` presets) + Recharts Channel Breakdown chart + 1-click `anksetu-mospi-4sector-value-study-audit.csv` download.
3. **`StatesPage.tsx`:** Interactive 36 States/UTs explorer with CPI/LFPR/Female LFPR/WPR switcher, Combined/Rural/Urban toggle, Recharts Top/Bottom rankings bar chart, and clickable state grid.
4. **`IndustryPage.tsx`:** Radix Tabs switching between GVA (8 industries), IIP Manufacturing (23 NIC groups), and WPI (3 major groups) with Recharts bar charts.
5. **`AskAndCheckPage.tsx`:** Unified EN/Hindi smart Q&A (covering CPI, Food, WPI, GDP, IIP, PLFS, and 4-Sector Value Study) + rule-based Claim Fact-Checker with strict *Official Release* vs. *Research Model* badges.
6. **`ToolsPage.tsx`:** Radix Tabs housing **My Prices** (browser-only household inflation calculator), **ARIMA Outlook FY27–FY31** (Recharts AreaChart with 80% confidence band, marked *Model*), and **Official Sources**.

---

## 5. Governance, Maintenance & Refresh Guide

- **Zero Grant Cost in CBA:** The ₹18,00,000 MoSPI project grant is strictly excluded from all corporate valuation calculations in `valueStudy.ts` and `ValueStudyPage.tsx`.
- **Models Always Labelled:** Research Model outputs (Value Study & ARIMA Outlook) always display explicit badges distinguishing them from official MoSPI releases.
- **Updating Sector Results:** Re-run `run_all.py` in any sector Master Package, regenerate `src/data/valueStudy.ts`, and verify locally with `npm run build`.
- **Local Verification:**
  ```bash
  npm install
  npm run dev      # http://localhost:5173
  npm run build    # TypeScript check (tsc --noEmit) + Vite production build
  ```
