# AnkSetu 2.0 (अंकसेतु) — India Official Statistics & Business Value Intelligence

AnkSetu 2.0 is a modern **React 18 + Vite + TypeScript + Tailwind CSS + Radix UI + Recharts** web application combining **live official MoSPI API data** (CPI, WPI, GDP, IIP, PLFS across 36 states/UTs & 23 NIC groups) with the audited **4-Sector / 20-Company MoSPI Official Statistics Business Value Assessment (2014–2026)**.

> **Disclaimer:** AnkSetu is an independent open-data application built on MoSPI releases and academic research (Asian Business School). It is **not** an official Government of India website.

## Highlights

- **Live MoSPI API (`api/data.js`):** Real-time CPI, WPI, GDP/GVA, IIP, PLFS, and dynamic k-means state peers with automatic verified snapshot fallback and `/fetch.html` status monitor.
- **MoSPI Business Value Studio (`ValueStudyPage`):** Full 2014–2026 parity across **FMCG, Consumer Durables, Automobile, and Banking (20 companies, 11/12 Clark–West significant)** — `₹340.29 Cr/yr` (`₹1,020.89 Cr` 3-year holdout; zero grant cost in CBA) with interactive Recharts 5-stage RMSE charts, 12-quarter rolling holdout trajectories, 3-tier VIF tables, live `Q1 FY2026-27` forecasts, Radix UI CFO simulator sliders, and 1-click CSV audit export.
- **Bilingual (English / हिंदी) & Dark Mode:** Full institutional Gov/Fintech responsive UI across desktop and mobile.

## Quick Start

```bash
npm install
npm run dev      # Local dev server with live /data.json (http://localhost:5173)
npm run build    # TypeScript type-check + production Vite bundle
```

## Documentation

- **[AGENTS.md](AGENTS.md)** — Design language, versioning and working rules.
- **[documentation.md](docs/documentation.md)** — How the app and live data pipeline work.
- **[CODE_DOCUMENTATION.md](docs/CODE_DOCUMENTATION.md)** — Full module-by-module code, API, schema, and maintenance documentation.
- **[VALUE_STUDY_ARCHITECTURE.md](docs/VALUE_STUDY_ARCHITECTURE.md)** — High-level architecture & project structure.
- **[data-inventory.md](docs/data-inventory.md)** — Live API vs. snapshot inventory.
