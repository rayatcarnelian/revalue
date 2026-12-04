import { NextResponse } from "next/server";
import { z } from "zod";
import { RegionEnum, SectorEnum, parseSanitizedResearchCsv, sanitizeText } from "@/domain/validation";
import { getAppSurface } from "@/lib/platform";
import { getFounderSession } from "@/server/auth/founder-session";
import { repository } from "@/server/repositories/local-demo-repository";

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update-inquiry"),
    inquiryId: z.string().min(2),
    status: z
      .enum([
        "submitted",
        "sourcing-hunt",
        "options-found",
        "review",
        "inspection",
        "offer",
        "collection",
        "completed",
        "closed",
      ])
      .optional(),
    sourcingNotes: z.string().max(1500).transform(sanitizeText).optional(),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("convert-inquiry-to-deal"),
    inquiryId: z.string().min(2),
    route: z.enum(["dealer-referral", "managed-resale", "sourcing"]),
    grossValueMyr: z.number().min(20).max(10_000_000),
    feeRate: z.number().min(0.01).max(0.4),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("update-deal-stage"),
    dealId: z.string().min(2),
    stage: z.enum([
      "lead",
      "qualified",
      "inspection",
      "offer",
      "agreed",
      "collection",
      "completed",
      "lost",
    ]),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("decide-approval"),
    approvalId: z.string().min(2),
    decision: z.enum(["approved", "rejected"]),
    rationale: z.string().max(500).transform(sanitizeText).default(""),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("request-asset-status"),
    assetId: z.string().min(2),
    targetStatus: z.enum(["draft", "in-review", "approved", "published", "withdrawn"]),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("create-draft"),
    recipientType: z.enum(["buyer", "seller", "partner"]),
    recipientId: z.string().min(1),
    channel: z.enum(["email", "whatsapp", "phone-script"]),
    subject: z.string().min(3).max(180).transform(sanitizeText),
    body: z.string().min(10).max(2500).transform(sanitizeText),
    generatedBy: z.enum(["template", "simulated-ai", "human"]).default("template"),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("mark-draft-sent"),
    draftId: z.string().min(2),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("add-expense"),
    dealId: z.string().nullable().default(null),
    description: z.string().min(3).max(200).transform(sanitizeText),
    amountMyr: z.number().min(1).max(1_000_000),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("import-csv"),
    csvText: z.string().min(10).max(100_000),
    source: z.enum(["chatgpt", "gemini", "grok", "manual"]).default("grok"),
    actor: z.string().min(2).max(60).default("Founder B"),
  }),
  z.object({
    action: z.literal("update-research"),
    recordId: z.string().min(2),
    verification: z.enum(["unverified", "verified", "rejected"]),
    actor: z.string().min(2).max(60).default("Founder B"),
  }),
  z.object({
    action: z.literal("create-bid-room"),
    inquiryId: z.string().nullable().default(null),
    title: z.string().min(4).max(160).transform(sanitizeText),
    sector: SectorEnum.default("kitchen-cold-chain"),
    targetRegion: RegionEnum.default("klang-valley"),
    targetQuantity: z.number().int().min(1).max(10000).default(1),
    buyerBudgetMyr: z.number().min(0).max(10_000_000).nullable().default(null),
    anonymizedSpec: z.string().min(10).max(1500).transform(sanitizeText),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("award-bid"),
    bidRoomId: z.string().min(2),
    bidId: z.string().min(2),
    buyerQuoteMyr: z.number().min(20).max(10_000_000),
    actor: z.string().min(2).max(60).default("Founder A"),
  }),
  z.object({
    action: z.literal("reset-demo"),
  }),
]);

export async function POST(request: Request) {
  if (getAppSurface() === "revalue") {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const session = await getFounderSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Founder authentication required." },
      { status: 401 },
    );
  }

  try {
    const raw: unknown = await request.json();
    const parsed = ActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid operational command." },
        { status: 400 },
      );
    }

    const cmd = parsed.data;
    let detail: unknown = null;

    switch (cmd.action) {
      case "update-inquiry":
        detail = await repository.updateInquiry(cmd);
        break;
      case "convert-inquiry-to-deal":
        detail = await repository.convertInquiryToDeal(cmd);
        break;
      case "update-deal-stage":
        detail = await repository.updateDealStage(cmd);
        break;
      case "decide-approval":
        detail = await repository.decideApproval(cmd);
        break;
      case "request-asset-status":
        detail = await repository.requestAssetStatusChange(cmd);
        break;
      case "create-draft":
        detail = await repository.createCommunicationDraft(cmd);
        break;
      case "mark-draft-sent":
        detail = await repository.markDraftSentManually(cmd.draftId, cmd.actor);
        break;
      case "add-expense":
        detail = await repository.addExpense(cmd);
        break;
      case "import-csv": {
        const result = parseSanitizedResearchCsv(cmd.csvText, cmd.source);
        const imported =
          result.valid.length > 0
            ? await repository.importResearchRecords(result.valid, cmd.actor)
            : [];
        detail = { importedCount: imported.length, errors: result.errors };
        break;
      }
      case "update-research":
        detail = await repository.updateResearchVerification(
          cmd.recordId,
          cmd.verification,
          cmd.actor,
        );
        break;
      case "create-bid-room":
        detail = await repository.createBidRoom(cmd);
        break;
      case "award-bid":
        detail = await repository.awardBidRoom(cmd);
        break;
      case "reset-demo":
        await repository.resetDemoStore();
        detail = { reset: true };
        break;
    }

    const snapshot = await repository.getWorkspaceSnapshot();
    return NextResponse.json({ ok: true, detail, snapshot });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed operational request." }, { status: 400 });
  }
}
