# ReValue × Yes Sales — Product Specification (`PRODUCT_SPECIFICATION.md`)

## 1. Venture Context & Pre-Launch Mandate

- **Venture:** ReValue (customer-facing B2B commercial equipment marketplace) + Yes Sales (internal commercial intelligence and operations system).
- **Initial geography:** Klang Valley, Malaysia (Bangsar, Kepong, Shah Alam, Cyberjaya, Klang, Ampang).
- **Business stage:** **PRE-LAUNCH PROTOTYPE.** No corporate entity registration, trading history, verified live inventory, partner contracts, revenue or operational guarantees exist or are claimed.
- **Asset-light operating model:** Equipment remains with the seller until a transaction is agreed. ReValue acts as an intermediary coordinating discovery, qualification, inspection arrangements and written commercial terms.
- **Pilot categories in scope:**
  1. Restaurant & café furniture
  2. Commercial furniture (dining, meeting, studio benching)
  3. Stainless steel non-electrical commercial kitchen fixtures
  4. Storage racks & shelving
- **Deferred roadmap categories:** Gas appliances, commercial refrigeration, complex electrical machinery, multi-floor hospitality FF&E and industrial spare parts (withheld unless managed by a qualified dealer/technician).

---

## 2. Core Public Workflows (ReValue)

1. **Homepage Discovery (`/`)**
   - Editorial hero with direct keyword + category search.
   - Interactive Category Discovery tabs with live demonstration lot counts and future roadmap disclosure.
   - Featured demonstration equipment cards with Save, Compare (up to 3) and Inquiry triggers.
   - Complete Business Clearance packages (`C-01`..`C-04`) comparing package vs individual lot totals.
   - Quick Recovery vs Maximum Recovery seller pathways paired with an illustrative net-proceeds calculator.
   - Smart Sourcing Request form with immediate deterministic catalog match feedback.
   - Four-step managed transaction explanation.
2. **Marketplace Search & Filtering (`/marketplace`)**
   - Deterministic keyword search across English terms, Bahasa Malaysia tags (`meja`, `kerusi`, `rak`, `keluli`, `sinki`), locations and Asset Passport IDs (`RV-xxxx`).
   - Facets: Category, Price range (MYR), Minimum lot quantity, Seller-reported condition, Klang Valley location, Availability status, and Independently Inspected toggle.
   - Sort options (`Relevance`, `Price Low → High`, `Price High → Low`, `Quantity`, `Recently Updated`), Grid/List view switcher, active removable filter chips, mobile filter drawer, URL query state persistence, and browser-local Recently Viewed strip.
3. **Product Detail & Asset Passport (`/marketplace/[slug]`)**
   - Multi-image gallery with thumbnails and keyboard-accessible (`ArrowLeft`, `ArrowRight`, `Escape`) fullscreen viewer.
   - Explicit separation between seller asking price and binding quotation, and between seller-reported condition and independent inspection.
   - `Unknown` displayed transparently wherever manufacturer, steel grade, load rating or weight is unreported.
   - **Asset Passport:** Unique ID, seller authorization state, ownership evidence review state, photographic evidence status, reported condition, independent inspection summary (rendered *only* where inspection evidence exists, i.e., `RV-3001` and `RV-4003`), availability, and chronological update history.
   - Sticky desktop & mobile actions: **Request quotation** and **Request inspection** (no direct checkout).
4. **Interactive Commercial Journeys (`/clearances`, `/compare`, `/saved`, `/source`, `/sell`, `/dealers`)**
   - Side-by-side 3-asset comparison matrix highlighting factual attribute differences without declaring technical suitability.
   - Browser-local Saved shortlist and simulated 6-stage Buyer Journey (`Inquiry submitted → Review → Inspection → Offer → Collection → Completed`).

---

## 3. Data & Security Architecture

- **19 Typed Domain Models (`src/domain/types.ts`):** `Buyer`, `Seller`, `Partner`, `Asset`, `AssetEvidence`, `Listing`, `ClearanceProject`, `PurchaseRequirement`, `Match`, `Inquiry`, `Deal`, `Quotation`, `CommunicationDraft`, `Approval`, `Transaction`, `Expense`, `Commission`, `ResearchRecord`, `AuditEvent`.
- **Server-Only Projection Boundary (`src/server/projections.ts`):** Guarded with `import "server-only"`. Only `listingStatus === "published"` records cross into `PublicListing`. Draft/in-review records (`RV-5001`, `RV-5002`), seller identities, contact details, `sellerMinimumMyr`, and `internalNotes` are stripped on the server.
- **Repository Layer (`src/server/repositories/*`):** `LocalDemoRepository` seeds 26 assets (24 public, 2 withheld), 4 collections, 6 sellers, 6 buyers, 8 purchase requirements, 5 partners and 5 simulated deals, persisting local form submissions to `.local-demo/runtime-store.json`. PostgreSQL + Row Level Security DDL is prepared in `supabase/schema.sql`.
- **AI Governance (`src/server/ai/interfaces.ts`):** Provider-independent interfaces for 10 logical roles; zero paid API keys required; mandatory human approval policy defined for all external communications, quotations, commitments and publishing.
