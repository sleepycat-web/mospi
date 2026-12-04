## Summary
<!-- Briefly describe what this PR changes and why. -->

## Key Changes
- [ ] Frontend UI / Pages (`src/pages/`, `src/components/`)
- [ ] Live MoSPI API / Backend (`api/data.js`)
- [ ] Econometric Value Study Data (`src/data/valueStudy.ts`)
- [ ] Documentation (`CODE_DOCUMENTATION.md`, `README.md`, `data-inventory.md`)

## Verification Checklist
- [ ] `npm run build` (`tsc --noEmit && vite build`) passes with zero errors
- [ ] `node -e "require('./api/data.js')"` loads cleanly (CommonJS verified)
- [ ] Bilingual (`EN` and `हिंदी`) labels verified on all updated screens
- [ ] Light Mode and Dark Mode contrast verified on desktop and mobile viewports
- [ ] Vercel Preview Deployment tested cleanly (including `/data.json` and `/fetch.html`)

## MoSPI Research Governance Check
- [ ] All econometric / ARIMA outputs are clearly labelled **Research Model / Not Official**
- [ ] ₹18,00,000 MoSPI project grant remains strictly excluded from corporate CBA denominators
- [ ] All sector metrics match the audited 2014–2026 Master Packages with zero discrepancies
