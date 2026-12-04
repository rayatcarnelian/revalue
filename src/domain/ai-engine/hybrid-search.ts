/**
 * Bilingual EN/BM Commercial Synonym Graph + Levenshtein Fuzzy Search Engine.
 * Runs deterministically on-device/server with zero paid API dependency, while preparing
 * seamless handoff to vector embeddings (`SemanticSearchProvider`) when pgvector is enabled.
 */

const SYNONYM_GROUPS: string[][] = [
  ["chiller", "fridge", "freezer", "refrigerator", "peti", "sejuk", "cold", "ais"],
  ["chair", "chairs", "kerusi", "seating", "stool", "stools", "bentwood", "banquette"],
  ["table", "tables", "meja", "worktable", "workbench", "desk", "desks", "bistro", "dining"],
  ["stainless", "steel", "keluli", "ss", "304", "inox", "metal"],
  ["rack", "racks", "rak", "shelf", "shelves", "shelving", "gondola", "pallet", "dunnage"],
  ["sink", "sinki", "basin", "bowl", "wash", "drainboard"],
  ["oven", "ketuhar", "bakery", "pastry", "deck", "combi", "roti", "kek"],
  ["espresso", "coffee", "kopi", "cafe", "barista", "kafe"],
  ["counter", "kaunter", "reception", "checkout", "cashier", "bar"],
  ["trolley", "troli", "cart", "castor", "caster", "roda", "wheel"],
  ["grease", "trap", "perangkap", "minyak"],
  ["forklift", "jack", "stacker", "warehouse", "gudang", "logistics"],
  ["office", "pejabat", "meeting", "conference", "workstation", "benching", "pod"],
  ["salon", "barber", "clinic", "klinik", "spa", "gunting"],
  ["gasket", "seal", "thermostat", "compressor", "spare", "part", "hardware"],
  ["tray", "pan", "gastronorm", "gn", "smallwares", "bain"],
  ["wok", "stove", "burner", "dapur", "gas", "fryer", "hood", "exhaust"],
  ["banquet", "hotel", "event", "hall", "folding", "bankuet"],
];

const SYNONYM_MAP = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  for (const term of group) {
    const existing = SYNONYM_MAP.get(term) ?? new Set<string>();
    for (const peer of group) {
      if (peer !== term) existing.add(peer);
    }
    SYNONYM_MAP.set(term, existing);
  }
}

export function expandWithSynonyms(token: string): string[] {
  const lower = token.toLowerCase();
  const peers = SYNONYM_MAP.get(lower);
  return peers ? [lower, ...Array.from(peers)] : [lower];
}

/** Fast bounded Levenshtein edit distance (max distance 2) for real typo tolerance. */
export function editDistanceWithin(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = temp;
      if (dp[j]! < rowMin) rowMin = dp[j]!;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[b.length]!;
}

/**
 * Matches a single query token against a corpus using exact substring, EN/BM synonym expansion,
 * or 1–2 character fuzzy typo tolerance. Returns weighted score + match reason.
 */
export function scoreFuzzyToken(
  token: string,
  fields: { id: string; title: string; tags: string; area: string; body: string },
): { points: number; via: "exact" | "synonym" | "fuzzy" | "none" } {
  // 1. Direct exact substring match (highest weight)
  let exact = 0;
  if (fields.id.includes(token)) exact += 55;
  if (fields.title.includes(token)) exact += 32;
  if (fields.tags.includes(token)) exact += 22;
  if (fields.area.includes(token)) exact += 16;
  if (fields.body.includes(token)) exact += 9;
  if (exact > 0) return { points: exact, via: "exact" };

  // 2. Bilingual EN/BM synonym expansion
  const expanded = expandWithSynonyms(token).slice(1);
  if (expanded.length > 0) {
    let synPts = 0;
    for (const syn of expanded) {
      if (fields.title.includes(syn)) synPts = Math.max(synPts, 24);
      else if (fields.tags.includes(syn)) synPts = Math.max(synPts, 18);
      else if (fields.body.includes(syn)) synPts = Math.max(synPts, 7);
    }
    if (synPts > 0) return { points: synPts, via: "synonym" };
  }

  // 3. Fuzzy typo match (tokens >= 4 chars, max edit distance 1 for len<=6 else 2)
  if (token.length >= 4) {
    const allowed = token.length <= 6 ? 1 : 2;
    const words = `${fields.title} ${fields.tags} ${fields.area}`
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    for (const w of words) {
      const dist = editDistanceWithin(token, w, allowed);
      if (dist <= allowed) {
        return { points: dist === 1 ? 15 : 10, via: "fuzzy" };
      }
    }
  }

  return { points: 0, via: "none" };
}
