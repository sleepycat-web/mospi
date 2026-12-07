# AGENTS.md

Guidance for anyone (human or AI) changing AnkSetu. Read the design language before you touch any UI.

## Project in one paragraph

AnkSetu is a bilingual (English / हिंदी) open-data app built on official MoSPI statistics. The front end is React 18 + Vite + TypeScript + Tailwind (`src/`). Live figures come from `/data.json`, which is the Vercel function `api/data.js` (CommonJS; `api/package.json` keeps that folder CommonJS). Locally, `npm install && npm run dev` is all you need: the `mospi-api` plugin in `vite.config.ts` runs `api/data.js` for `/data.json`, so the dev server shows live data like production. Docs live in `docs/` (README stays at the root). It is an independent app, not an official Government of India portal, so the UI must look sober and trustworthy, never like a marketing landing page.

## Design language

The look comes from the original single-file AnkSetu (before v2). It follows GIGW / UX4G conventions: a flat, calm government portal. When in doubt, choose plainer.

### Principles

1. **Flat and quiet.** Use solid surfaces and 1px borders. No gradients, glows, blur, glassmorphism, frosted panels, or floating orbs.
2. **One brand, one accent.** Ashoka-style navy/blue is the brand. Saffron is the only accent. Green and red appear only for meaning (good / bad), never for decoration.
3. **Figures are the hero.** Numbers are large, semibold, and in tabular figures. Decoration never competes with data.
4. **Every icon earns its place.** Icons appear only where they help navigation or carry state (nav items, theme / language toggles, verdict ticks and crosses, download, external link). No sparkles, shields, wands, rockets, "AI" or "research" icons, and no emoji in UI copy.
5. **Honest labelling.** Official releases and research-model figures always look different (see "Governance labels").

### Typography

- **Only Noto Sans** (+ Noto Sans Devanagari for Hindi). Load weights 400–800 from Google Fonts.
- **Never use a monospace / typewriter font**, not for numbers, codes, or tables. Figures use Noto Sans with `font-variant-numeric: tabular-nums` (the `.num` class in `src/index.css`, weight 600).
- Scale: page `h1` 28–31px bold (`text-2xl sm:text-3xl font-bold`), section `h2` 19–24px bold, card title 15–16px bold, body 16px / 1.5, captions 12–13px.
- Kicker above a page title: 12px, bold, uppercase, `tracking-wider`, in navy-2 (`text-gov-navy2`, dark: `text-blue-300`).
- Use `font-bold` (700) for headings. `font-extrabold` (800) is reserved for the AnkSetu wordmark.

### Colour tokens

Tailwind's `slate` scale is remapped to these neutrals in `tailwind.config.js`, so `slate-*` classes already match. Prefer the tokens below to Tailwind's stock blues and ambers.

| Role | Light | Dark | Tailwind |
| --- | --- | --- | --- |
| Page background | `#F3F5F9` | `#0A1220` | `bg-slate-50` / `dark:bg-slate-950` |
| Surface (cards) | `#FFFFFF` | `#111C31` | `bg-white` / `dark:bg-slate-900` |
| Surface 2 (hover, active, segmented bg) | `#E9EEF7` | `#23314D` | `bg-slate-100` / `dark:bg-slate-800` |
| Line (borders, dividers) | `#D9E0EC` | `#23314D` | `border-slate-200` / `dark:border-slate-800` |
| Ink (text) | `#0D1B33` | `#E8EEF8` | `text-slate-900` / `dark:text-slate-100` |
| Muted text | `#566480` | `#9AA9C2` | `text-slate-500` / `dark:text-slate-400` |
| Brand | `#1C3F94` | `#8FB0FF` | `gov-blue` / `dark:…-blue-300` |
| Header / footer navy | `#0B2A5B` | `#0B1A33` | `bg-gov-navy` |
| Navy 2 (sidebar band, kickers) | `#123A7A` | `#13274A` | `gov-navy2` |
| Accent text (on light) | `#B85A00` | `#FFA347` | `text-accent` |
| Accent soft background | `#FFEFD9` | `#2B1D0B` | `bg-accent-soft` |
| Saffron (logo, highlight bar, kicker rule) | `#FF9933` | same | `gov-saffron` |
| Good | `#17724A` | `#4CC38A` | `gov-emerald` / emerald |
| Bad | `#B42318` | `#FF8A7A` | rose |
| Emphasis tint (one panel per screen, e.g. a chart beside a lead story) | `#EEF3FC` | `#13274A` at 50% | `bg-[#EEF3FC]` |

Charts: series in brand blue (`#2F5FC4` reads on both themes), the single highlighted value in saffron `#FF9933`, gridlines `#C9D6EE`/`#D9E0EC` dashed, axis text `#566480`/`#7C8BA8`. State maps use one blue ramp, lightest = lowest.

### Shape, depth, spacing

- Radius: cards and tiles 10px (`rounded-2xl` is remapped to 10px), buttons and inputs 8px (`rounded-lg` / `rounded-xl`), chips and pills fully round. Never larger than 10px on a container.
- Shadows: none on cards. The only shadows are the sticky header (`shadow-md`) and a soft hover on clickable tiles. `shadow-sm` and `shadow-xl` are remapped to `none` on purpose; do not add arbitrary shadows back.
- Hover = border turns brand blue (and optionally the soft shadow). No lifting (`-translate-y`), scaling (`hover:scale-*`), or pulsing.
- Spacing rhythm: 16px card padding (24px on wide hero panels), 10–14px gaps in grids, 18–24px between sections.

### Layout

- **Header:** solid navy bar, sticky. It holds the logo (white disc, saffron ring, dashed green inner ring, three navy bars under a saffron arch; `Logo` in `Layout.tsx`), the wordmark "Ank**Setu**" with Setu in saffron, a small outlined version tag (currently `2.1`, keep it in step with `package.json`), the tagline (hidden under `sm`), the live-data status, the हिंदी/EN toggle, and the theme toggle.
- **Desktop (`lg`+):** a 240–260px sticky sidebar plus content. The sidebar is a bordered card with a navy-2 header band ("WORKSPACE", uppercase white), with items separated by 1px lines. The active item is a soft brand-tint fill (`#E8EEFA`, dark `#182744`) with brand-blue text and icon. No left-border stripe or indicator bar. A status card below explains live vs snapshot data and the "not an official portal" disclaimer.
- **Mobile:** single column with a fixed bottom tab bar (white, top border, 58px tall, 10.5px labels, icons 20px). The active tab is brand blue (same weight as the others, so nothing shifts), with no indicator bar. It respects `env(safe-area-inset-bottom)`.
- KPI tiles: 2 columns on phones, 3 on `sm`, 5 on `xl`.
- No layout shift when switching tabs: `html { scrollbar-gutter: stable }` keeps the width constant, and active states change colour or fill only, never font weight, borders or padding.
- No horizontal page scroll at 360px. Wide tables live inside `overflow-x-auto`. Grid/flex children that hold charts or tables need `min-w-0` (the shared `Card` already has it).

### Components

- **Card:** white surface, 1px line, 10px radius, no shadow. Title 15–16px bold, description 12–13px muted.
- **Stat strip** (preferred over boxed mini-cards): figures in a row separated by 1px vertical rules, value semibold 16–20px, label 12px muted beneath. Keep value and unit on one line (`whitespace-nowrap`, or `&nbsp;` between ₹ and Cr).
- **Buttons:** primary = solid brand blue with white text, 8px radius, 40–48px tall. Secondary = surface-2. Avoid saffron buttons; saffron is for small highlights.
- **Chips** (filters, shortcuts): white, 1px line, fully round, 40px tall, brand border on hover, brand fill when pressed.
- **Segmented control:** surface-2 track, the selected segment is white with ink text.
- **Badges:** small, borderless, tinted pills: neutral (`#E8EEFA` / brand text), good (`#E2F3EA` / green), bad (`#FCE6E3` / red), accent (`#FFEFD9` / `#B85A00`). Never outlined or dashed. They may wrap; never force `whitespace-nowrap` on long text.
- **Inputs:** 16px text (prevents iOS zoom), 44px+ tall, 8px radius, 1px line, brand focus ring.
- **Placeholders are short and plain:** "Search state", "Ask a question", "Paste a claim". No examples, ellipses, or marketing in placeholders. Put guidance in a label or helper text instead.
- **Empty / no-result states:** a dashed 1px line box with centred muted text.

### Governance labels

- Official MoSPI figures carry their release / period in muted caption text.
- Research-model figures (the Value Study, forecasts) are labelled with the plain accent-coloured text "Research model" / "शोध मॉडल". No icons, no glow.
- Kickers are plain text: no coloured side rule, stripe, or underline bar.

### Accessibility and language

- Every string is bilingual through `L(en, hi)`. Never ship English-only UI text.
- Visible focus: 2px brand outline (white on navy). Touch targets at least 40px, 44px for inputs.
- Text contrast at least 4.5:1 in both themes. `slate-400` is only for dark-mode muted text.
- Respect `prefers-reduced-motion`. Motion is limited to colour and border transitions and chart entry.

### Don'ts (seen in past AI-generated changes)

- Accent stripes: coloured left/top border bars on cards, nav items, tabs, callouts or kickers (`border-l-4`, `border-l-[3px]`, indicator bars). Show state with a fill or text colour instead.
- Outlined or dashed pill badges. Badges are borderless tints.

- `bg-gradient-*`, `blur-*`, `backdrop-blur`, glowing orbs, translucent `bg-white/10` glass panels.
- Sparkles / ShieldCheck / SlidersHorizontal or similar decorative icons next to headings or badges.
- Monospace numerals, `font-extrabold` everywhere, all-caps marketing headlines.
- `rounded-3xl`, `shadow-xl`, hover lift, `animate-pulse` status dots.
- Long example-laden placeholders.
- Removing content to make a layout fit. Fix the layout instead.

## Versioning

The version shows in three places, which must always match:

1. `package.json` → `"version"`
2. The header tag in `src/components/Layout.tsx` (the small outlined label next to the wordmark)
3. `<title>` in `index.html`

Bump it in the same change that ships the work:

- **Minor change** (a fix, a new filter or search, copy or styling refinements, a new chart on an existing page): add **0.1**. 2.1 → 2.2 → 2.3, and 2.9 → 2.10 (it does not roll over to 3.0).
- **Major change** (a redesign, a new section or tab, a new data source or API contract, a change in tech stack, or anything that breaks how people use the app): go to the **next whole number** and reset to **.0**. 2.3 → 3.0.

In `package.json` write it as `MAJOR.MINOR.0` (2.2 → `2.2.0`). In the UI and title, show `MAJOR.MINOR` only (`2.2`). Mention the new version in the commit message.

## Knowledge graph (graphify)

`graphify-out/` holds a knowledge graph of this repo (`graph.json`, `GRAPH_REPORT.md`, and `cache/` keyed by file content). It is committed so every developer and agent can query it without paying to rebuild it.

- **Use it first.** For questions about how the code fits together, query the existing graph (`/graphify query "…"`) before reading files one by one. Do not rebuild it unprompted.
- **Ask to update the graph after every major version** (e.g. 2.x → 3.0). Once the version bump is done, ask the user: "This is a major release. Update the knowledge graph now (`/graphify --update`)?" Run it only if they agree. `--update` re-extracts only changed files, so the cost stays small.
- Minor versions don't need a graph update unless the user asks.
- Commit the refreshed `graphify-out/` files with the release. Machine-specific files (`graphify-out/.graphify_*`, `cache/stat-index.json`) are git-ignored.

## Working rules

- Type-check with `npx tsc --noEmit` and build with `npm run build` before committing.
- Check every tab at 390px and 1280px, in light and dark, and make sure there is no horizontal scroll.
- Keep `api/data.js` CommonJS and dependency-free.
