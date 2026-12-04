import { z } from "zod";

/** Strips control characters and collapses excessive whitespace to sanitize user/imported strings. */
export function sanitizeText(input: string): string {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

const cleanString = (min: number, max: number, label: string) =>
  z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= min, { message: `${label} must be at least ${min} characters.` })
    .refine((v) => v.length <= max, { message: `${label} must be ${max} characters or fewer.` });

export const SectorEnum = z.enum([
  "fb-cafe",
  "kitchen-cold-chain",
  "office-workspace",
  "retail-minimart",
  "warehouse-logistics",
  "hospitality-hotel",
  "industrial-workshop",
  "clinic-salon",
  "smallwares-fixtures",
  "spare-parts",
]);

export const RegionEnum = z.enum([
  "klang-valley",
  "penang-northern",
  "johor-southern",
  "east-coast",
  "sabah-sarawak",
]);

export const InquiryInputSchema = z.object({
  kind: z.enum([
    "quotation",
    "inspection",
    "collection-interest",
    "on-demand-sourcing",
    "quote-basket",
    "general",
  ]),
  assetId: z.string().max(32).nullable().optional(),
  referenceId: z.string().max(32).nullable().optional(),
  collectionId: z.string().max(32).nullable().optional(),
  sector: SectorEnum.nullable().optional(),
  region: RegionEnum.nullable().optional(),
  budgetMaxMyr: z.number().min(0).max(10_000_000).nullable().optional(),
  basketItems: z
    .array(
      z.object({
        id: z.string().max(32),
        tier: z.enum(["ready-lot", "on-demand-reference"]),
        title: cleanString(2, 160, "Item title"),
        quantity: z.number().int().min(1).max(10000),
        indicativeMyr: z.number().min(0).nullable(),
      }),
    )
    .max(50)
    .optional(),
  name: cleanString(2, 80, "Your name"),
  businessName: cleanString(2, 120, "Business name"),
  email: z
    .string()
    .transform((s) => sanitizeText(s).toLowerCase())
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Enter a valid email address.",
    }),
  phone: cleanString(7, 30, "Phone or WhatsApp number"),
  preferredContact: z.enum(["email", "phone", "whatsapp"]),
  quantity: z.number().int().positive().max(10000).nullable().optional(),
  message: cleanString(6, 1500, "Inquiry details"),
});

export type InquiryInput = z.infer<typeof InquiryInputSchema>;

export const SourcingRequestInputSchema = z.object({
  category: z.enum([
    "restaurant-cafe",
    "commercial-furniture",
    "stainless-steel",
    "storage-shelving",
  ]),
  description: cleanString(12, 1200, "Equipment description"),
  quantityMin: z.number().int().min(1, "Quantity must be at least 1.").max(5000),
  budgetMaxMyr: z.number().min(20, "Minimum illustrative budget is RM 20.").max(5_000_000).nullable(),
  area: cleanString(3, 80, "Location"),
  acceptableConditions: z
    .array(z.enum(["excellent", "good", "fair", "needs-attention"]))
    .min(1, "Select at least one acceptable condition."),
  requiredBy: z.string().max(20).nullable(),
  canCollect: z.boolean(),
  contactName: cleanString(2, 80, "Contact name"),
  businessName: cleanString(2, 120, "Business name"),
  email: z
    .string()
    .transform((s) => sanitizeText(s).toLowerCase())
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Enter a valid email address.",
    }),
  preferredContact: z.enum(["email", "phone", "whatsapp"]),
});

export type SourcingRequestInput = z.infer<typeof SourcingRequestInputSchema>;

/** Section 10 — Multi-asset Seller Studio submission schema (always enters as `in-review`). */
export const SellerSubmissionItemSchema = z.object({
  title: cleanString(3, 140, "Equipment title"),
  subtitle: z.string().max(160).transform(sanitizeText).optional().default(""),
  category: z.enum([
    "restaurant-cafe",
    "commercial-furniture",
    "stainless-steel",
    "storage-shelving",
  ]),
  manufacturer: z.string().max(80).transform(sanitizeText).nullable().optional(),
  model: z.string().max(80).transform(sanitizeText).nullable().optional(),
  material: z.string().max(120).transform(sanitizeText).nullable().optional(),
  quantity: z.number().int().min(1).max(10000),
  unitLabel: cleanString(1, 32, "Unit label"),
  condition: z.enum(["excellent", "good", "fair", "needs-attention"]),
  conditionNotes: z.string().max(500).transform(sanitizeText).optional().default(""),
  knownDefects: z.array(z.string().max(240).transform(sanitizeText)).max(15).default([]),
  askingPriceMyr: z.number().min(20, "Asking price must be at least RM 20.").max(5_000_000),
  sellerMinimumMyr: z.number().min(0).max(5_000_000).nullable().optional(),
  widthCm: z.number().min(1).max(5000).nullable().optional(),
  depthCm: z.number().min(1).max(5000).nullable().optional(),
  heightCm: z.number().min(1).max(5000).nullable().optional(),
  photoCount: z.number().int().min(0).max(20).default(0),
});

export const SellerSubmissionSchema = z.object({
  businessName: cleanString(2, 120, "Business name"),
  businessType: cleanString(2, 80, "Business type"),
  contactName: cleanString(2, 80, "Contact name"),
  contactEmail: z
    .string()
    .transform((s) => sanitizeText(s).toLowerCase())
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: "Enter a valid contact email.",
    }),
  contactPhone: cleanString(7, 30, "Phone / WhatsApp"),
  area: z.enum([
    "Bangsar, Kuala Lumpur",
    "Kepong, Kuala Lumpur",
    "Shah Alam, Selangor",
    "Cyberjaya, Selangor",
    "Klang, Selangor",
    "Ampang, Selangor",
  ]),
  preferredRoute: z.enum(["quick-recovery", "maximum-recovery", "undecided"]),
  clearanceDeadline: z.string().max(20).nullable().optional(),
  collectionNotes: cleanString(6, 500, "Collection requirements"),
  dismantlingNotes: cleanString(3, 500, "Dismantling requirements"),
  ownershipDeclared: z.literal(true, {
    message: "You must confirm ownership authority before submitting.",
  }),
  authorizationGranted: z.literal(true, {
    message: "You must authorize ReValue to review and evaluate this submission.",
  }),
  items: z.array(SellerSubmissionItemSchema).min(1, "Add at least one equipment item.").max(20),
});

export type SellerSubmissionInput = z.infer<typeof SellerSubmissionSchema>;

/** Section 11 — CSV Research Import sanitizer (ChatGPT / Gemini / Grok). */
export interface ParsedCsvImport {
  valid: {
    source: "chatgpt" | "gemini" | "grok" | "manual";
    recordType: "buyer" | "seller" | "dealer" | "opportunity";
    name: string;
    sourceUrl: string | null;
    checkedOn: string | null;
    raw: Record<string, string>;
  }[];
  errors: { row: number; reason: string }[];
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(sanitizeText(cur));
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(sanitizeText(cur));
  return out;
}

export function parseSanitizedResearchCsv(
  csvText: string,
  defaultSource: "chatgpt" | "gemini" | "grok" | "manual",
): ParsedCsvImport {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      valid: [],
      errors: [{ row: 1, reason: "CSV must contain a header row and at least one data row." }],
    };
  }

  const headers = splitCsvLine(lines[0]!).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  const valid: ParsedCsvImport["valid"] = [];
  const errors: ParsedCsvImport["errors"] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]!);
    const raw: Record<string, string> = {};
    headers.forEach((h, idx) => {
      raw[h] = cols[idx] ?? "";
    });

    const name = raw.name || raw.company || raw.business_name || raw.title || "";
    if (name.length < 2) {
      errors.push({ row: i + 1, reason: "Missing required name / company column." });
      continue;
    }

    const typeRaw = (raw.record_type || raw.type || "dealer").toLowerCase();
    const recordType: "buyer" | "seller" | "dealer" | "opportunity" =
      typeRaw === "buyer" || typeRaw === "seller" || typeRaw === "opportunity"
        ? typeRaw
        : "dealer";

    const srcRaw = (raw.source || defaultSource).toLowerCase();
    const source: "chatgpt" | "gemini" | "grok" | "manual" =
      srcRaw === "chatgpt" || srcRaw === "gemini" || srcRaw === "grok" ? srcRaw : defaultSource;

    const urlCandidate = raw.source_url || raw.evidence_url || raw.url || "";
    const safeUrl =
      urlCandidate && /^https?:\/\//i.test(urlCandidate) ? urlCandidate.slice(0, 300) : null;

    valid.push({
      source,
      recordType,
      name: name.slice(0, 140),
      sourceUrl: safeUrl,
      checkedOn: (raw.checked_on || raw.verification_date || "").slice(0, 20) || null,
      raw,
    });
  }

  return { valid, errors };
}
