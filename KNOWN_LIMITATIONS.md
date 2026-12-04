# Known Limitations & Production-Readiness Boundaries (`KNOWN_LIMITATIONS.md`)

## 1. Security & Authentication Limitations (Critical Before Any Deployment)

1. **No Server-Side Authentication on `/yes-sales` Yet:**
   - `/yes-sales` is a local-only demonstration workspace running on `localhost`. It currently has **no login, session management or role-based access control**.
   - **Do not deploy** `/yes-sales` to any public or shared network until server-side authentication (e.g. Supabase Auth with MFA) and row-level authorization are implemented and audited.
2. **Local Demonstration Persistence Only:**
   - Runtime form submissions (`/api/inquiries`, `/api/sourcing`) write to `.local-demo/runtime-store.json` on the local filesystem, and Saved/Compare/Recent trays write to `window.localStorage`.
   - Browser `localStorage` and unencrypted local JSON files provide **zero production security, multi-user concurrency or backup durability**. Do not enter real personal data (PII) or confidential commercial records into the prototype.
3. **No CSRF / Rate-Limiting Middleware on Local API Routes:**
   - `/api/inquiries` and `/api/sourcing` validate and sanitize payloads with Zod, but production deployment requires authenticated sessions, per-IP rate limiting and abuse protection.

---

## 2. Commercial, Legal & Operational Limitations

1. **Pre-Launch Venture Status:**
   - ReValue has no registered legal entity, business license, insurance policy, verified inventory, dealer referral contracts or revenue history.
2. **Fictional Dataset & Illustrative Media:**
   - All 26 assets, 6 sellers, 6 buyers, 5 partners and 5 deals are invented Klang Valley scenarios (`isDemo: true`).
   - 13 equipment/scene images in `/public/images/demo/` are AI-generated illustrative visuals; the remaining 19 image slots render bespoke orthographic SVG drawings (`Placeholder · Illustration`) due to local image-generation quota exhaustion (HTTP 429; documented in `docs/IMAGE_MANIFEST.md`). None represent real items or condition evidence.
3. **Deterministic Search & Matching Only:**
   - Marketplace search and sourcing match counts use transparent deterministic keyword and attribute rules. Semantic vector search (`SemanticSearchProvider`) and AI provider adapters (`AiProviderAdapter`) are clean architectural interfaces only — no external LLM APIs are connected.

---

## 3. Environment Observations During Sprint A

- **Design Benchmark Browser Inspection:** Chrome remote-debugging (`DevToolsActivePort`) was not active in the local environment when invoked. Per Section 03 rules, no scraping or challenge workarounds were attempted, and abstract transferable design principles were documented in `DESIGN_SYSTEM.md`.
