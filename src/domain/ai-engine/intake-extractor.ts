import type { Area, CategoryId, ReportedCondition } from "@/domain/types";

/**
 * Messy WhatsApp / Notes → Structured Multi-Asset NLP Extractor for Seller Studio.
 * Turns raw Malaysian seller WhatsApp messages ("kedai tutup Shah Alam, 20 bentwood chairs RM 1400...")
 * into pre-validated Seller Studio asset items in under 10ms locally.
 */

export interface ExtractedSellerItem {
  title: string;
  category: CategoryId;
  quantity: number;
  unitLabel: string;
  askingPriceMyr: number;
  condition: ReportedCondition;
  widthCm: string;
  depthCm: string;
  heightCm: string;
  knownDefectsText: string;
}

export interface ExtractedIntakeBatch {
  detectedArea: Area | null;
  detectedUrgent: boolean;
  items: ExtractedSellerItem[];
  confidenceNote: string;
}

function detectAreaFromText(lower: string): Area | null {
  if (/bangsar|kl|kuala lumpur|damansara|mont kiara/.test(lower)) return "Bangsar, Kuala Lumpur";
  if (/kepong|segambut|jinjang|selayang/.test(lower)) return "Kepong, Kuala Lumpur";
  if (/shah alam|subang|pj|petaling jaya|puchong/.test(lower)) return "Shah Alam, Selangor";
  if (/cyberjaya|putrajaya|kajang|bangi/.test(lower)) return "Cyberjaya, Selangor";
  if (/klang|port klang|setia alam/.test(lower)) return "Klang, Selangor";
  if (/ampang|cheras|setapak|wangsa/.test(lower)) return "Ampang, Selangor";
  return null;
}

function classifyCategory(lower: string): CategoryId {
  if (/stainless|steel|worktable|sink|sinki|trolley|keluli|prep|hood|chiller|freezer|oven/.test(lower)) {
    return "stainless-steel";
  }
  if (/rack|rak|shelving|shelf|pallet|dunnage|gondola|wire/.test(lower)) {
    return "storage-shelving";
  }
  if (/desk|office|meeting|sofa|dining table|oak|communal/.test(lower)) {
    return "commercial-furniture";
  }
  return "restaurant-cafe";
}

function inferUnitLabel(lower: string): string {
  if (/chair|kerusi/.test(lower)) return "chairs";
  if (/stool/.test(lower)) return "stools";
  if (/table|meja|desk/.test(lower)) return "tables";
  if (/rack|rak|shelf|shelving/.test(lower)) return "racks";
  if (/sink|sinki/.test(lower)) return "sink units";
  if (/trolley|troli/.test(lower)) return "trolleys";
  return "units";
}

export function parseMessySellerText(rawText: string): ExtractedIntakeBatch {
  const lowerAll = rawText.toLowerCase();
  const detectedArea = detectAreaFromText(lowerAll);
  const detectedUrgent = /urgent|asap|segera|tutup|closing|handover|clearance/.test(lowerAll);

  // Split by newlines, semicolons, bullet markers, or comma-delimited item clauses with RM/qty
  const segments = rawText
    .replace(/\r\n/g, "\n")
    .split(/\n|;|•|\|/)
    .flatMap((seg) => (seg.includes("RM") && seg.split(",").length > 1 ? seg.split(",") : [seg]))
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  const items: ExtractedSellerItem[] = [];

  for (const seg of segments) {
    const low = seg.toLowerCase();
    // Skip pure header/location lines without quantity or price or equipment keyword
    const hasPrice = /rm\s*\d+/i.test(seg);
    const hasEquipWord =
      /chair|kerusi|table|meja|worktable|sink|sinki|rack|rak|shelf|shelving|counter|kaunter|sofa|desk|trolley|cabinet|gondola|stool|booth|bench|chiller|oven/.test(
        low,
      );
    if (!hasPrice && !hasEquipWord) continue;

    // Extract quantity (e.g. "20 bentwood chairs" or "4x worktable")
    const qtyMatch = seg.match(/\b(\d{1,3})\s*(?:x|pcs|units|unit|nos|sets|set)?\s+[a-zA-Z]/);
    const quantity = qtyMatch?.[1] ? Math.max(1, Number(qtyMatch[1])) : 1;

    // Extract price (handles "RM 70 each" vs "RM 1,500")
    const priceMatch = seg.match(/rm\s*(\d{1,3}(?:,\d{3})*|\d+)(?:\s*(each|per|\/unit|sebiji|satu))?/i);
    let askingPriceMyr = 800;
    if (priceMatch?.[1]) {
      const rawNum = Number(priceMatch[1].replace(/,/g, ""));
      askingPriceMyr = priceMatch[2] ? rawNum * quantity : rawNum;
    }

    // Extract dimensions e.g. "150x60x85cm" or "180 x 60 cm"
    const dimMatch = seg.match(/(\d{2,3})\s*[x×]\s*(\d{2,3})(?:\s*[x×]\s*(\d{2,3}))?\s*(?:cm)?/i);

    // Extract condition & defects cues
    let condition: ReportedCondition = "good";
    if (/like new|mint|excellent|baru/.test(low)) condition = "excellent";
    else if (/scratch|dent|wear|worn|stain|fair|scuff|tear|chip/.test(low)) condition = "fair";
    else if (/broken|rosak|repair|damaged/.test(low)) condition = "needs-attention";

    const defectMatch = seg.match(/(?:slight|minor|light|small)?\s*(?:scratch|dent|chip|tear|stain|rust|scuff|loose)[^,.;]*/i);

    // Clean title by stripping price & leading count noise
    const cleanTitle = seg
      .replace(/rm\s*\d[\d,]*(?:\s*(?:each|per|\/unit|total|nego))?/gi, "")
      .replace(/^\d+\s*(?:x|pcs|units|nos)?\s*/i, "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[-–•:\s]+|[-–•:\s]+$/g, "")
      .slice(0, 90);

    if (cleanTitle.length < 3) continue;

    items.push({
      title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
      category: classifyCategory(low),
      quantity,
      unitLabel: inferUnitLabel(low),
      askingPriceMyr: Math.max(20, Math.round(askingPriceMyr)),
      condition,
      widthCm: dimMatch?.[1] ?? "",
      depthCm: dimMatch?.[2] ?? "",
      heightCm: dimMatch?.[3] ?? "",
      knownDefectsText: defectMatch?.[0]?.trim() ?? "",
    });
  }

  return {
    detectedArea,
    detectedUrgent,
    items,
    confidenceNote:
      items.length > 0
        ? `Extracted ${items.length} structured lot(s) locally. Review every dimension, defect and asking price before submitting.`
        : "Could not detect structured items — include equipment names and approximate RM prices.",
  };
}
