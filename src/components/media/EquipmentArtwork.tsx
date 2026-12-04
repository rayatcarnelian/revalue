import type { DrawingKind } from "@/domain/types";
import { cn } from "@/lib/cn";

interface EquipmentArtworkProps {
  kind: DrawingKind;
  className?: string;
}

/**
 * Bespoke architectural orthographic SVG illustrations used ONLY when a local photograph
 * is absent from /public/images/demo (documented in docs/IMAGE_MANIFEST.md).
 * Never impersonates photographic condition evidence.
 */
export function EquipmentArtwork({ kind, className }: EquipmentArtworkProps) {
  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
       aria-hidden="true"
      className={cn("h-full w-full select-none", className)}
    >
      {/* Subtle architectural elevation grid */}
      <defs>
        <pattern id={`rv-grid-${kind}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" stroke="#DFE4DD" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="320" height="240" fill="#F6F5EF" />
      <rect x="16" y="16" width="288" height="208" fill={`url(#rv-grid-${kind})`} opacity="0.7" />
      <line x1="36" y1="194" x2="284" y2="194" stroke="#B7C3B2" strokeWidth="1.25" />

      <g stroke="#14231E" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {renderDrawing(kind)}
      </g>
    </svg>
  );
}

function renderDrawing(kind: DrawingKind) {
  switch (kind) {
    case "chair":
      return (
        <>
          <path d="M122 194 L128 130 L192 130 L198 194" />
          <path d="M134 194 L138 134 M186 194 L182 134" stroke="#59655F" />
          <rect x="122" y="124" width="76" height="8" rx="2" fill="#EDEddF" />
          <path d="M128 124 C128 74, 192 74, 192 124" />
          <path d="M140 124 C140 88, 180 88, 180 124" stroke="#59655F" />
        </>
      );
    case "stool":
      return (
        <>
          <ellipse cx="160" cy="84" rx="34" ry="8" fill="#E8EDE5" />
          <path d="M132 88 L120 194 M188 88 L200 194 M148 92 L144 194 M172 92 L176 194" />
          <line x1="126" y1="152" x2="194" y2="152" />
        </>
      );
    case "table-round":
      return (
        <>
          <ellipse cx="160" cy="96" rx="68" ry="14" fill="#FFFFFF" />
          <line x1="160" y1="110" x2="160" y2="186" strokeWidth="3" />
          <ellipse cx="160" cy="190" rx="34" ry="6" fill="#B7C3B2" />
        </>
      );
    case "table-rect":
      return (
        <>
          <polygon points="74,104 114,82 246,82 206,104" fill="#E8EDE5" />
          <rect x="74" y="104" width="132" height="7" fill="#FFFFFF" />
          <path d="M206 104 L246 82 L246 89 L206 111 Z" fill="#DFE4DD" />
          <path d="M84 111 L84 194 M196 111 L196 194 M238 90 L238 176 M120 111 L120 176" />
        </>
      );
    case "banquette":
      return (
        <>
          <rect x="68" y="86" width="184" height="58" rx="4" fill="#E8EDE5" />
          <line x1="114" y1="86" x2="114" y2="144" stroke="#59655F" />
          <line x1="160" y1="86" x2="160" y2="144" stroke="#59655F" />
          <line x1="206" y1="86" x2="206" y2="144" stroke="#59655F" />
          <rect x="64" y="144" width="192" height="16" rx="2" fill="#FFFFFF" />
          <rect x="70" y="160" width="180" height="34" fill="#DFE4DD" />
        </>
      );
    case "sofa":
      return (
        <>
          <rect x="62" y="102" width="196" height="44" rx="5" fill="#E8EDE5" />
          <rect x="62" y="138" width="196" height="28" rx="4" fill="#FFFFFF" />
          <line x1="127" y1="102" x2="127" y2="166" stroke="#59655F" />
          <line x1="193" y1="102" x2="193" y2="166" stroke="#59655F" />
          <path d="M76 166 L76 194 M244 166 L244 194 M160 166 L160 194" />
        </>
      );
    case "counter":
      return (
        <>
          <rect x="60" y="92" width="200" height="10" fill="#FFFFFF" />
          <rect x="66" y="102" width="188" height="92" fill="#E8EDE5" />
          <line x1="160" y1="102" x2="160" y2="194" />
          <line x1="113" y1="102" x2="113" y2="194" stroke="#59655F" />
          <line x1="207" y1="102" x2="207" y2="194" stroke="#59655F" />
        </>
      );
    case "desk":
      return (
        <>
          <polygon points="58,112 96,88 262,88 224,112" fill="#FFFFFF" />
          <rect x="58" y="112" width="166" height="6" fill="#DFE4DD" />
          <line x1="78" y1="100" x2="242" y2="100" stroke="#B7C3B2" strokeDasharray="4 4" />
          <path d="M66 118 L66 194 M216 118 L216 194 M254 94 L254 176 M142 118 L142 194" />
        </>
      );
    case "worktable":
      return (
        <>
          <rect x="64" y="96" width="192" height="10" fill="#FFFFFF" />
          <rect x="74" y="162" width="172" height="7" fill="#E8EDE5" />
          <path d="M74 106 L74 194 M246 106 L246 194 M92 106 L92 186 M228 106 L228 186" />
        </>
      );
    case "sink":
      return (
        <>
          <rect x="62" y="78" width="196" height="14" fill="#E8EDE5" />
          <rect x="62" y="92" width="196" height="10" fill="#FFFFFF" />
          <rect x="128" y="102" width="54" height="34" fill="#DFE4DD" />
          <rect x="190" y="102" width="54" height="34" fill="#DFE4DD" />
          <path d="M72 102 L72 194 M248 102 L248 194 M72 168 L248 168" />
        </>
      );
    case "shelf-wall":
      return (
        <>
          <rect x="66" y="84" width="188" height="7" fill="#FFFFFF" />
          <path d="M86 91 L86 116 L110 91 M234 91 L234 116 L210 91" />
          <rect x="66" y="138" width="188" height="7" fill="#FFFFFF" />
          <path d="M86 145 L86 170 L110 145 M234 145 L234 170 L210 145" />
        </>
      );
    case "trolley":
      return (
        <>
          <rect x="96" y="78" width="128" height="7" fill="#FFFFFF" />
          <rect x="96" y="122" width="128" height="7" fill="#FFFFFF" />
          <rect x="96" y="166" width="128" height="7" fill="#FFFFFF" />
          <path d="M96 68 L96 180 M224 68 L224 180" />
          <circle cx="106" cy="187" r="7" fill="#E8EDE5" />
          <circle cx="214" cy="187" r="7" fill="#E8EDE5" />
        </>
      );
    case "cabinet":
      return (
        <>
          <rect x="66" y="94" width="188" height="9" fill="#FFFFFF" />
          <rect x="72" y="103" width="176" height="83" fill="#E8EDE5" />
          <line x1="160" y1="103" x2="160" y2="186" />
          <line x1="148" y1="138" x2="148" y2="152" />
          <line x1="172" y1="138" x2="172" y2="152" />
          <path d="M80 186 L80 194 M240 186 L240 194" />
        </>
      );
    case "pallet-rack":
      return (
        <>
          <path d="M68 54 L68 194 M86 54 L86 194 M160 54 L160 194 M248 54 L248 194" strokeWidth="2.2" />
          <path d="M68 74 L86 96 L68 118 L86 140 L68 162 L86 184" stroke="#59655F" />
          <rect x="68" y="82" width="180" height="8" fill="#E8EDE5" />
          <rect x="68" y="138" width="180" height="8" fill="#E8EDE5" />
        </>
      );
    case "dunnage":
      return (
        <>
          <rect x="68" y="148" width="184" height="12" fill="#FFFFFF" />
          <line x1="94" y1="148" x2="94" y2="160" />
          <line x1="126" y1="148" x2="126" y2="160" />
          <line x1="160" y1="148" x2="160" y2="160" />
          <line x1="194" y1="148" x2="194" y2="160" />
          <line x1="226" y1="148" x2="226" y2="160" />
          <path d="M76 160 L76 194 M160 160 L160 194 M244 160 L244 194" strokeWidth="2.2" />
        </>
      );
    case "gondola":
      return (
        <>
          <line x1="160" y1="58" x2="160" y2="186" strokeWidth="3" />
          <rect x="78" y="180" width="164" height="14" fill="#E8EDE5" />
          <path d="M96 92 L160 92 L224 92 M90 124 L230 124 M84 154 L236 154" />
        </>
      );
    case "rack":
    default:
      return (
        <>
          <path d="M84 56 L84 194 M236 56 L236 194 M100 62 L100 188 M220 62 L220 188" />
          {[68, 98, 128, 158, 184].map((y) => (
            <rect key={y} x="84" y={y} width="152" height="5" fill="#FFFFFF" />
          ))}
        </>
      );
  }
}
