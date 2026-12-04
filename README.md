# ReValue × Yes Sales

**Pre-launch local demonstration prototype — B2B commercial asset recovery, sourcing & resale marketplace + internal sales operating system (Klang Valley, Malaysia).**

> **Pre-launch status notice:** ReValue is a proposed founding venture. No registered corporate entity, trading history, live verified inventory, commercial partner contracts, customer revenue or operational guarantees exist or are implied. All 26 equipment records, 4 clearance packages, sellers, buyers and deals in this repository are fictional demonstration scenarios.

---

## Local Environment & Quick Start

### Prerequisites

- **Node.js** `>= 20.9.0` (verified on Node `v24.13.0`)
- **npm** `>= 10` (verified on npm `11.6.2`)
- Zero external API keys, database servers or paid services required. Fonts (`Space Grotesk Variable` and `Inter Variable`) and demonstration imagery are hosted locally inside the repository.

### Exact Local Run Instructions (Split-Platform Architecture)

ReValue (public customer marketplace) and Yes Sales (private founder OS) run as **two completely separate servers** sharing one synchronized data layer:

```powershell
# 1. Install dependencies (if not already installed)
npm install

# 2. Terminal 1 — Start Public ReValue Marketplace on http://localhost:3000
#    (Yes Sales routes are blocked with 404 on this public server)
npm run dev:revalue

# 3. Terminal 2 — Start Private Yes Sales OS on http://localhost:3001
#    (Protected by dedicated Founder Login Gate; connects live to ReValue)
npm run dev:yes-sales
```

- **Public Marketplace (for buyers, sellers & dealers):** `http://localhost:3000`
- **Private Operations OS (founders only):** `http://localhost:3001`

### Independent Production Deployment (Two Separate Apps / Domains)

```powershell
# Build & run ReValue public site (e.g. revalue.my)
npm run build:revalue
npm run start:revalue

# Build & run Yes Sales private OS (e.g. ops.revalue.my)
npm run build:yes-sales
npm run start:yes-sales
```

Set `APP_SURFACE=revalue` on your public deployment and `APP_SURFACE=yes-sales`, `NEXT_PUBLIC_REVALUE_URL=https://revalue.my`, `YES_SALES_SESSION_SECRET`, and `YES_SALES_FOUNDERS_JSON` (or Supabase Auth) on your private Yes Sales deployment.

### Quality, Type-Check, Lint, Test & Build Commands

```powershell
# Run TypeScript strict type checking
npm run typecheck

# Run ESLint (Next.js Core Web Vitals + TypeScript rules)
npm run lint

# Run automated Vitest unit & security-boundary tests
npm run test

# Create an optimized production build
npm run build

# Serve the production build locally on http://localhost:3000
npm run start
```

---

## Key Routes

| Route | Surface | Purpose |
| --- | --- | --- |
| `/` | ReValue (Public) | Editorial homepage: hero search, interactive category discovery, featured equipment, business clearances, recovery pathways + calculator, sourcing form, process overview |
| `/marketplace` | ReValue (Public) | All-Malaysia Two-Tier Catalog (24 Ready Lots + 32 On-Demand References across 10 B2B sectors), bilingual EN/BM + fuzzy typo search, zero-dead-end custom sourcing |
| `/kit-builder` | ReValue (Public) | **AI Space-to-Kit Configurator:** natural-language EN/BM venue brief → budget-constrained BOM, 3D volumetric lorry sizing & Scope-3 carbon savings |
| `/market-index` | ReValue (Public) | **Malaysia Commercial Asset Price & Residual Index:** interactive 5-year depreciation curves, resale liquidity scores & interstate arbitrage matrix |
| `/bid/[id]` | ReValue (Zero-Login Dealer Portal) | **Blind Multi-Dealer Reverse-Bid Portal:** zero-login anti-circumvention link where dealers submit confidential wholesale bids without seeing buyer identity or competing bids (`POST /api/bid-rooms/[id]/bids`) |
| `/marketplace/[slug]` | ReValue (Public) | Product Detail Page, fullscreen gallery, **Asset Passport + DPP integrity seal**, 3D doorway/lift fit check, valuation & ESG impact, WhatsApp brief & quotation dialog |
| `/clearances` & `/clearances/[slug]` | ReValue (Public) | Complete business clearance packages (`C-01`..`C-04`) with package vs individual lot pricing |
| `/compare` | ReValue (Public) | Side-by-side comparison of up to 3 demonstration assets |
| `/saved` | ReValue (Public) | Browser-local saved shortlist & session inquiry history |
| `/source` | ReValue (Public) | Guided Smart Sourcing Request flow |
| `/sell` | ReValue (Public) | Seller recovery pathways, illustrative net-proceeds calculator & 9-step Seller Studio overview |
| `/dealers` | ReValue (Public) | Dealer buyback referral overview & demonstration criteria intake |
| `/yes-sales` | Yes Sales (Private Demo) | Full 15-module Linear-inspired commercial OS: Sourcing Desk, **Blind Bid Rooms**, **SLA Autopilot & Headcount Compression OS**, AI Intelligence Playbook, Approval Queue, Deals Kanban + **1-Click 4-Doc Deal Pack**, Matching, Assets, Buyers, Sellers, Partners, Communications, Finance, CSV Importer, Settings |

---

## Documentation Index

- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — Industrial Luxury colour tokens, self-hosted typography, grid rules and benchmark synthesis
- [PRODUCT_SPECIFICATION.md](./PRODUCT_SPECIFICATION.md) — Venture scope, public workflows, Asset Passport rules and shared data architecture
- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) — Sprint-by-sprint status, completed deliverables and upcoming Sprint B–D work
- [TEST_REPORT.md](./TEST_REPORT.md) — Measured test, lint, typecheck, build and multi-viewport (`390px`, `768px`, `1440px`) inspection results + screenshot paths
- [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md) — Pre-launch security, authentication, database and media limitations
- [docs/IMAGE_MANIFEST.md](./docs/IMAGE_MANIFEST.md) — Inventory of local illustrative photographs and orthographic placeholder slots
