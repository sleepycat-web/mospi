# Graph Report - mospi  (2026-12-07)

## Corpus Check
- Corpus is ~29,145 words - fits in a single context window. You may not need a graph.

## Summary
- 308 nodes · 624 edges · 14 communities (9 shown, 5 thin omitted)
- Extraction: 91% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- React Pages and UI Kit
- MoSPI API Function Internals
- NPM Dependencies
- Architecture and Value Study Docs
- Design Language Rules
- Data Blocks and Fetch Pipeline
- TypeScript Config
- App Shell and Live Data Hook
- Vercel Deployment Config
- API CommonJS Package
- Legacy Patch Pipeline
- Vercel Deploy Command

## God Nodes (most connected - your core abstractions)
1. `AnkSetu Design Language (GIGW / UX4G)` - 21 edges
2. `Data inventory: live vs hardcoded` - 17 edges
3. `ValueStudyPage()` - 15 edges
4. `cn()` - 14 edges
5. `Card()` - 14 edges
6. `CardHeader()` - 14 edges
7. `CardTitle()` - 14 edges
8. `CardDescription()` - 14 edges
9. `CardContent()` - 14 edges
10. `ToolsPage()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `Not-fetched (hardcoded) data table` --semantically_similar_to--> `Data inventory: live vs hardcoded`  [INFERRED] [semantically similar]
  public/fetch.html → docs/data-inventory.md
- `Principles: official numbers only, models labelled, right place/time, privacy, bilingual` --semantically_similar_to--> `Governance labels (official release vs "Research model")`  [INFERRED] [semantically similar]
  docs/documentation.md → AGENTS.md
- `Legacy single-file app (render(), data-act delegation)` --conceptually_related_to--> `Typography: Noto Sans only, no monospace`  [AMBIGUOUS]
  docs/documentation.md → AGENTS.md
- `UI kit src/components/ui.tsx (Card, Badge, Button, RadixSlider, RadixTabs)` --conceptually_related_to--> `Badges: borderless tinted pills (neutral/good/bad/accent)`  [AMBIGUOUS]
  docs/CODE_DOCUMENTATION.md → AGENTS.md
- `AskAndCheckPage.tsx (Q&A + Claim Fact-Checker)` --implements--> `Governance labels (official release vs "Research model")`  [INFERRED]
  docs/CODE_DOCUMENTATION.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **api/data.js independent MoSPI data blocks run via Promise.allSettled** — docs_code_documentation_build, docs_code_documentation_cpiblock, docs_code_documentation_iipblock, docs_code_documentation_gdpblock, docs_code_documentation_plfsblock, docs_code_documentation_wpiblock, docs_code_documentation_peersfrom [EXTRACTED 1.00]
- **Live data flow: MoSPI API -> api/data.js -> /data.json -> app/status page with snapshot fallback** — docs_code_documentation_api_data_js, agents_data_json_endpoint, docs_code_documentation_usemospilive, docs_code_documentation_mospisnapshot, public_fetch_load, docs_value_study_architecture_vercel_json_rewrite, agents_mospi_api_vite_plugin [INFERRED 0.85]
- **Value Study research model: data, diagnostics, simulator and labelling** — docs_code_documentation_valuestudy_data, docs_code_documentation_valuestudypage, docs_code_documentation_cfo_simulator, docs_code_documentation_clark_west_test, docs_code_documentation_vif_audit, docs_code_documentation_five_stage_rmse, agents_governance_labels [INFERRED 0.85]

## Communities (14 total, 5 thin omitted)

### Community 0 - "React Pages and UI Kit"
Cohesion: 0.14
Nodes (44): react, recharts, App(), Badge(), Button(), Card(), CardContent(), CardDescription() (+36 more)

### Community 1 - "MoSPI API Function Internals"
Cohesion: 0.08
Nodes (52): agent, BROAD, build(), cmpFQ(), cmpYM(), CPI_BASE, CPI_DIV, CPI_ITEM_HI (+44 more)

### Community 2 - "NPM Dependencies"
Cohesion: 0.06
Nodes (41): dependencies, clsx@^2.1.1, lucide-react@^0.460.0, @radix-ui/react-slider@^1.2.1, @radix-ui/react-tabs@^1.1.1, react@^18.3.1, react-dom@^18.3.1, recharts@^2.13.3 (+33 more)

### Community 3 - "Architecture and Value Study Docs"
Cohesion: 0.06
Nodes (35): AnkSetu (bilingual MoSPI open-data app), /data.json endpoint (Vercel function api/data.js), mospi-api plugin (vite.config.ts) serving /data.json in dev, api/data.js Vercel serverless MoSPI function, AnkSetu 2.0 system architecture & tech stack, ARIMA Outlook FY27-FY31 (80% band), Two-Layer CFO & Monte Carlo Simulator, Clark-West (2007) significance test (+27 more)

### Community 4 - "Design Language Rules"
Cohesion: 0.07
Nodes (24): Badges: borderless tinted pills (neutral/good/bad/accent), Bilingual L(en, hi) helper, Card component spec, Chart colour rules (brand blue series, saffron highlight), Colour tokens (slate remap, gov-navy, gov-blue, gov-saffron), Desktop sidebar (WORKSPACE band, status card), Sticky navy header with Logo, wordmark, version tag, toggles, AnkSetu Logo (saffron ring, dashed green ring, three navy bars, saffron arch) (+16 more)

### Community 5 - "Data Blocks and Fetch Pipeline"
Cohesion: 0.10
Nodes (32): build() - Promise.allSettled over data blocks, cpiBlock(), gdpBlock(), get(path, params, maxPages) - parallel pagination, getJSON(url, timeoutMs) - 8 MB streaming ceiling, getRetry(url) - 3 attempts, no 4xx retry, iipBlock(), peersFrom(cpi, plfsq) - k-means state peers (+24 more)

### Community 6 - "TypeScript Config"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+6 more)

### Community 7 - "App Shell and Live Data Hook"
Cohesion: 0.33
Nodes (6): Layout(), LayoutProps, Logo(), TabKey, MOSPI_SNAPSHOT, LiveMeta

### Community 8 - "Vercel Deployment Config"
Cohesion: 0.29
Nodes (6): maxDuration, buildCommand, functions, api/data.js, outputDirectory, rewrites

## Ambiguous Edges - Review These
- `Typography: Noto Sans only, no monospace` → `Legacy single-file app (render(), data-act delegation)`  [AMBIGUOUS]
  docs/documentation.md · relation: conceptually_related_to
- `Badges: borderless tinted pills (neutral/good/bad/accent)` → `UI kit src/components/ui.tsx (Card, Badge, Button, RadixSlider, RadixTabs)`  [AMBIGUOUS]
  docs/CODE_DOCUMENTATION.md · relation: conceptually_related_to
- `AnkSetu 2.0 overview (README)` → `index.html Vite entry page (AnkSetu 2.1 title)`  [AMBIGUOUS]
  index.html · relation: conceptually_related_to

## Knowledge Gaps
- **26 isolated node(s):** `Tailwind slate scale remap (tailwind.config.js)`, `Chart colour rules (brand blue series, saffron highlight)`, `Desktop sidebar (WORKSPACE band, status card)`, `Mobile fixed bottom tab bar (58px, safe-area)`, `MoSPI Business Value Studio (ValueStudyPage, Rs 340.29 Cr/yr)` (+21 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 101 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Data inventory: live vs hardcoded` connect `Data Blocks and Fetch Pipeline` to `Architecture and Value Study Docs`, `Design Language Rules`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `Tailwind slate scale remap (tailwind.config.js)`, `Chart colour rules (brand blue series, saffron highlight)`, `Desktop sidebar (WORKSPACE band, status card)` to the rest of the system?**
  _26 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `React Pages and UI Kit` be split into smaller, more focused modules?**
  _Cohesion score 0.137012987012987 - nodes in this community are weakly interconnected._
- **Why does `AnkSetu Design Language (GIGW / UX4G)` connect `Design Language Rules` to `Architecture and Value Study Docs`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `MoSPI API Function Internals` be split into smaller, more focused modules?**
  _Cohesion score 0.08282828282828283 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Typography: Noto Sans only, no monospace` and `Legacy single-file app (render(), data-act delegation)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Badges: borderless tinted pills (neutral/good/bad/accent)` and `UI kit src/components/ui.tsx (Card, Badge, Button, RadixSlider, RadixTabs)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._