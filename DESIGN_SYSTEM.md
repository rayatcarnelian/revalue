# ReValue × Yes Sales — Design System (`DESIGN_SYSTEM.md`)

## 1. Creative Direction: Industrial Luxury

ReValue combines architectural editorial composition, honest industrial material cues and compact software precision.

- **Wordmark:** `revalue.` (lowercase `Space Grotesk Variable` with muted sage/slate period)
- **Primary statement:** *Value does not expire.*
- **Secondary positioning:** *Better assets. Smarter business.*
- **Two distinct experiences, one architecture:**
  - **ReValue (Public Marketplace):** Warm ivory `#F6F5EF` ground, crisp `#FFFFFF` specification sheets, deep forest `#14231E` anchor surfaces, generous negative space, editorial asymmetrical grids.
  - **Yes Sales (Private Operating System):** Ink charcoal `#141716` / `#191C1B` high-density operational workspace inspired by Linear, compact tabular rows, monospace IDs and restrained semantic pills.

---

## 2. Benchmark Principles & Access Disclosure (Section 03)

*Environment note:* Direct live Chrome remote-debugging inspection (`DevToolsActivePort`) was unavailable in the local workstation session (`ENOENT` on Chrome user profile debugging port). Per Section 03 instructions, no anti-bot workarounds or scraping scripts were attempted; instead, the eight specified benchmark domains were synthesized strictly as abstract, transferable UX and architectural principles:

| Benchmark | Transferable Design & Workflow Principle Applied |
| --- | --- |
| **1stDibs** | Editorial curation, calm warm-neutral ground (`#F6F5EF`), generous whitespace, and clear lot provenance framing. |
| **Airbnb** | Scannable category navigation, responsive 4:3 card aspect ratios, sticky detail action panel, and keyboard-accessible fullscreen gallery. |
| **Back Market** | Explicit, plain-language condition grading (`Excellent`, `Good`, `Fair`, `Needs attention`) separated from independent inspection status. |
| **Machinio** | Prominent technical specifications, lot quantities, area-level location, and non-checkout quotation/inspection inquiry workflows. |
| **Stripe** | Numbered architectural section eyebrows (`01 / ...` – `06 / ...`), disciplined typographic hierarchy, and crisp explanatory process steps. |
| **Linear** | Compact dark-surface density in `/yes-sales`, monospace entity IDs (`RV-1001`, `D-301`), subtle hairline borders, and sub-200ms transitions. |
| **AllSurplus** | Bundled Business Clearance collections (`C-01`..`C-04`) pairing full-package pricing alongside individual lot inspection. |
| **Exapro** | Transparent distinction between seller minimum (private), asking price (public) and agreed commission/referral structure. |

---

## 3. Colour Tokens (`src/app/globals.css`)

| Token | Hex | Role |
| --- | --- | --- |
| `--color-forest` | `#14231E` | Primary brand surface, primary CTA background, Asset Passport header, footer |
| `--color-ink` | `#191C1B` | Primary typography and high-contrast borders |
| `--color-ivory` | `#F6F5EF` | Primary editorial page canvas |
| `--color-ivory-deep` | `#EDECE3` | Media frames and subtle hover surfaces |
| `--color-surface` | `#FFFFFF` | Specification cards, tables, inputs, dialogs |
| `--color-sage` | `#B7C3B2` | Muted botanical accent on deep forest surfaces |
| `--color-muted` | `#59655F` | Secondary body copy, metadata labels (WCAG AA compliant on `#F6F5EF` and `#FFFFFF`) |
| `--color-line` | `#DFE4DD` | 1px architectural grid lines and card hairlines |
| `--color-status-verified-*` | `#183D2E` / `#E7F0EB` | Independently inspected / reported-available status |
| `--color-status-pending-*` | `#664513` / `#F5EEDF` | Awaiting confirmation / fair condition / demo collection tag |
| `--color-status-caution-*` | `#782B22` / `#F7E9E7` | Validation alerts / needs-attention condition |

---

## 4. Typography & Scale

Both font families are **locally self-hosted** via `@fontsource-variable/space-grotesk` and `@fontsource-variable/inter` — zero external Google Fonts requests are made at build or runtime.

- **Display (`--font-display` — Space Grotesk Variable):**
  - Hero heading (`.rv-hero-heading`): `clamp(2.35rem, 5.1vw, 4.65rem)` (~74px at 1440px, ~38px at 390px), `line-height: 1.03`, `letter-spacing: -0.035em`.
  - Section heading (`.rv-section-heading`): `clamp(1.75rem, 3.1vw, 2.75rem)`, `line-height: 1.1`, `letter-spacing: -0.03em`.
  - Numeric prices & metrics: `font-variant-numeric: tabular-nums`.
- **Body & Interface (`--font-sans` — Inter Variable):**
  - Eyebrows (`.rv-eyebrow`): `12px`, uppercase, `letter-spacing: 0.11em`, weight `600`.
  - Body copy: `14px–16px` with `1.6` line height; minimum metadata badge size `11px` with high-contrast foregrounds.

---

## 5. Layout, Spacing, Media & Motion Rules

- **Container (`.rv-container`):** `max-width: 1360px`, horizontal padding `20px` (mobile), `32px` (tablet), `48px` (desktop), 12-column grid alignment.
- **Corner radii:** `8px` (`rounded-lg`) for buttons/inputs, `12px` (`rounded-xl`) for structured panels.
- **Media honesty:** `EquipmentMedia` pairs locally hosted demonstration photographs with `EquipmentArtwork` orthographic SVG drawings for placeholder slots, always displaying `Illustrative · Demo` or `Placeholder · Illustration`.
- **Motion & Accessibility:** Transitions run `150ms–300ms` (`ease-out`) and collapse to near-zero duration automatically under `@media (prefers-reduced-motion: reduce)`. All dialogs (`Mobile Menu`, `Mobile Filters`, `Fullscreen Lightbox`, `Inquiry Dialog`) use Radix UI primitives with focus trapping, `Escape` dismissal, and visible `:focus-visible` outlines.
