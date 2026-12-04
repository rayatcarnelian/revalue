# ReValue Demonstration Image Manifest

All photographs stored under `/public/images/demo/` are **AI-generated illustrative scenes** created specifically for the pre-launch demonstration prototype.

- **Strict honesty policy (Section 04):** None of these images represent actual equipment for sale or evidence of physical condition. Every public card, detail view and fullscreen viewer displays an explicit `Illustrative · Demo` or `Placeholder · Illustration` badge, and every public Asset Passport marks photographic evidence as `Illustrative images only — not photographs of this item`.
- **Automatic replacement mechanism:** `src/server/demo-data/images.ts` checks `/public/images/demo/<base-name>.(jpg|jpeg|png|webp)` at runtime. Dropping a founder-provided or licensed photograph with the matching file base name replaces the orthographic drawing placeholder automatically without code changes.

## Local Photographs Present (13)

| Base name | File | Dimensions | Primary usage |
| --- | --- | --- | --- |
| `hero-cafe-interior` | `/public/images/demo/hero-cafe-interior.jpg` | 1376 × 768 | Homepage editorial hero |
| `col-cafe-package` | `/public/images/demo/col-cafe-package.jpg` | 1264 × 848 | Collection `C-01` (Café furniture package) |
| `col-restaurant-clearance` | `/public/images/demo/col-restaurant-clearance.jpg` | 1264 × 848 | Collection `C-02` (Restaurant equipment clearance) |
| `rc-bentwood-chairs` | `/public/images/demo/rc-bentwood-chairs.jpg` | 1200 × 896 | `RV-1001` Bentwood café chairs |
| `rc-marble-bistro-tables` | `/public/images/demo/rc-marble-bistro-tables.jpg` | 1200 × 896 | `RV-1002` Round marble bistro tables |
| `rc-banquette-booth` | `/public/images/demo/rc-banquette-booth.jpg` | 1200 × 896 | `RV-1003` Banquette booth seating |
| `cf-oak-dining-tables` | `/public/images/demo/cf-oak-dining-tables.jpg` | 1200 × 896 | `RV-2001` Solid oak dining tables |
| `ss-worktable-undershelf` | `/public/images/demo/ss-worktable-undershelf.jpg` | 1200 × 896 | `RV-3001` Stainless worktables with undershelf |
| `ss-double-sink` | `/public/images/demo/ss-double-sink.jpg` | 1200 × 896 | `RV-3002` Double-bowl sink with drainboard |
| `ss-prep-table-backsplash` | `/public/images/demo/ss-prep-table-backsplash.jpg` | 1200 × 896 | `RV-3003` Stainless prep tables with backsplash |
| `ss-wall-shelves` | `/public/images/demo/ss-wall-shelves.jpg` | 1200 × 896 | `RV-3004` Wall-mounted stainless shelves |
| `st-mobile-shelving` | `/public/images/demo/st-mobile-shelving.jpg` | 1200 × 896 | `RV-4005` Mobile steel shelving on castors |
| `st-gondola-shelving` | `/public/images/demo/st-gondola-shelving.jpg` | 1200 × 896 | `RV-4006` Double-sided gondola shelving |

## Orthographic Placeholder Slots Ready for Founder Replacement (19)

Rendered via bespoke architectural linework (`src/components/media/EquipmentArtwork.tsx`) with `Placeholder · Illustration` badges:

- `rc-bar-stools` (`RV-1004` Oak and steel bar stools)
- `rc-rattan-outdoor-set` (`RV-1005` Rattan outdoor café set)
- `rc-timber-service-counter` (`RV-1006` Freestanding oak service counter)
- `cf-upholstered-dining-chairs` (`RV-2002` Upholstered dining chairs)
- `cf-communal-table` (`RV-2003` Communal timber dining table)
- `cf-meeting-table` (`RV-2004` Meeting table with eight chairs)
- `cf-lounge-sofa` (`RV-2005` Modular lounge sofa)
- `cf-office-desks` (`RV-2006` Open-plan benching desks)
- `ss-trolley` (`RV-3005` Three-tier stainless service trolleys)
- `ss-cabinet-sliding-doors` (`RV-3006` Stainless steel work cabinet)
- `st-chrome-wire-shelving` (`RV-4001` Chrome wire shelving)
- `st-boltless-rack` (`RV-4002` Boltless steel racks)
- `st-pallet-rack` (`RV-4003` Heavy-duty pallet racking)
- `st-dunnage-rack` (`RV-4004` Aluminium dunnage racks)
- `col-kitchen-upgrade` (`C-03` Commercial kitchen upgrade hero)
- `col-office-package` (`C-04` Office furniture package hero)
- `detail-timber-joinery` (Secondary detail gallery slot)
- `detail-upholstery` (Secondary detail gallery slot)
- `detail-brushed-steel` (Secondary detail gallery slot)
- `detail-shelf-bracket` (Secondary detail gallery slot)
