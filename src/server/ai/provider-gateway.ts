import "server-only";

/**
 * Unified AI Provider Readiness Gateway.
 * Reports transparently whether optional cloud multimodal LLM providers (Gemini / OpenAI)
 * are configured via server environment variables — and defaults cleanly to 100% local
 * algorithmic engines with zero external spend or credentials required.
 */

export interface AiGatewayStatus {
  activeMode: "local-algorithmic" | "cloud-gemini" | "cloud-openai";
  cloudGeminiConfigured: boolean;
  cloudOpenAiConfigured: boolean;
  localCapabilities: {
    id: string;
    name: string;
    technique: string;
    status: "active-local";
  }[];
  upgradeNote: string;
}

export function getAiGatewayStatus(): AiGatewayStatus {
  const cloudGeminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const cloudOpenAiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());

  const activeMode = cloudGeminiConfigured
    ? "cloud-gemini"
    : cloudOpenAiConfigured
      ? "cloud-openai"
      : "local-algorithmic";

  return {
    activeMode,
    cloudGeminiConfigured,
    cloudOpenAiConfigured,
    localCapabilities: [
      {
        id: "space-to-kit",
        name: "Space-to-Kit BOM Optimizer",
        technique: "EN/BM intent parser + budget-constrained knapsack packing + lorry volume solver",
        status: "active-local",
      },
      {
        id: "spatial-fit",
        name: "3D Doorway/Lift Fit & Lorry Bin-Packing",
        technique: "Rigid-body axis clearance math + Malaysian cargo-bed volumetric packing",
        status: "active-local",
      },
      {
        id: "vision-cv",
        name: "Seller Photo Quality CV & WhatsApp Parser",
        technique: "Client-side HTML5 Canvas luminance/Laplacian sharpness + multi-asset regex/NLP",
        status: "active-local",
      },
      {
        id: "pricing-esg",
        name: "Pricing Band, ESG Carbon & Passport Seal",
        technique: "Category depreciation model + material CO₂e intensity + FNV-64 / SHA-256 DPP hash",
        status: "active-local",
      },
      {
        id: "hybrid-search",
        name: "Bilingual EN/BM + Fuzzy Typo Search",
        technique: "Commercial synonym graph + bounded Levenshtein edit distance (≤2 edits)",
        status: "active-local",
      },
      {
        id: "sourcing-playbook",
        name: "Yes Sales Hunt Playbook & RM/hr Optimizer",
        technique: "Regional dealer routing + Grok/Mudah query builder + founder-hour unit economics",
        status: "active-local",
      },
    ],
    upgradeNote:
      activeMode === "local-algorithmic"
        ? "Running 100% locally at RM 0 API cost. Add GEMINI_API_KEY or OPENAI_API_KEY in server .env after founder approval to unlock live cloud vision extraction & pgvector semantic embeddings."
        : "Cloud API key detected in server environment; human approval gates remain strictly enforced.",
  };
}
