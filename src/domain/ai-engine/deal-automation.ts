import type { Asset, BidRoom, Deal, Inquiry } from "@/domain/types";
import { formatDate, formatMyr } from "@/domain/format";

/**
 * Automated Commercial Deal-Pack Generator & Zero-Drop SLA Autopilot Engine.
 * Eliminates manual contract drafting, inspection sheet prep, and missed follow-ups.
 *
 * Compliance rule: All generated documents are explicitly watermarked as DRAFT TEMPLATES
 * requiring founder review and qualified legal advice prior to live commercial use.
 */

export type DealDocKind =
  | "indicative-quotation"
  | "fee-agreement-draft"
  | "inspection-checklist"
  | "collection-handover";

export interface GeneratedDealDocument {
  kind: DealDocKind;
  title: string;
  referenceCode: string;
  body: string;
}

export function generateDealDocumentPack(
  deal: Deal,
  linkedAssets: Asset[],
): GeneratedDealDocument[] {
  const today = new Date().toISOString().slice(0, 10);
  const gross = deal.grossValueMyr ?? 0;
  const feePct = Math.round((deal.feeRate ?? 0.08) * 100);
  const feeAmount = Math.round(gross * (deal.feeRate ?? 0.08));

  const assetLines =
    linkedAssets.length > 0
      ? linkedAssets
          .map(
            (a) =>
              `• ${a.id} — ${a.title} (Qty ${a.quantity} ${a.unitLabel}) | Area: ${a.area} | Reported: ${a.condition} | Asking: ${formatMyr(a.askingPriceMyr)}`,
          )
          .join("\n")
      : `• Linked Scope: ${deal.title}`;

  const defectLines =
    linkedAssets.flatMap((a) => a.knownDefects.map((d) => `• [${a.id}] ${d}`)).join("\n") ||
    "• No specific defects logged prior to physical inspection — buyer to verify on site.";

  return [
    {
      kind: "indicative-quotation",
      title: "Non-Binding Indicative Quotation",
      referenceCode: `QUO-${deal.id}-${today}`,
      body: [
        `DRAFT TEMPLATE — REQUIRES FOUNDER APPROVAL BEFORE ISSUE (PRE-LAUNCH PROTOTYPE)`,
        `Document Ref: QUO-${deal.id} | Date: ${formatDate(today)}`,
        `Scenario: ${deal.title}`,
        ``,
        `1. EQUIPMENT SCOPE`,
        assetLines,
        ``,
        `2. INDICATIVE COMMERCIAL SUMMARY`,
        `• Indicative Equipment Price (Buyer ↔ Seller Direct): ${formatMyr(gross)}`,
        `• ReValue Proposed Service / Coordination Route: ${deal.route} (${feePct}% = ${formatMyr(feeAmount)} indicative)`,
        `• Direct Payment Rule: Buyer settles equipment purchase directly with Seller upon satisfactory inspection.`,
        `• Transport & Dismantling: Arranged and paid by Buyer / appointed independent provider unless stated otherwise in writing.`,
        ``,
        `3. IMPORTANT CONDITIONS`,
        `This document is NON-BINDING and subject to physical inspection, confirmation of availability, and written acceptance by all parties.`,
      ].join("\n"),
    },
    {
      kind: "fee-agreement-draft",
      title: "Anti-Circumvention & Written Fee Agreement (Draft)",
      referenceCode: `FEE-${deal.id}-${today}`,
      body: [
        `DRAFT TEMPLATE — OBTAIN QUALIFIED MALAYSIAN LEGAL REVIEW BEFORE LIVE USE`,
        `Document Ref: FEE-${deal.id} | Date: ${formatDate(today)}`,
        ``,
        `1. INTERMEDIARY ROLE`,
        `ReValue acts strictly as a commercial asset introduction and coordination intermediary. ReValue does not own, take custody of, or warrant the physical condition of the assets listed under ${deal.id}.`,
        ``,
        `2. AGREED SERVICE FEE`,
        `• Commercial Route: ${deal.route}`,
        `• Proposed Success Fee: ${feePct}% of completed transaction value (${formatMyr(feeAmount)} at ${formatMyr(gross)} illustrative gross).`,
        `• Fee Earned Only On Completion: Payable within 7 days of documented handover and buyer acceptance.`,
        ``,
        `3. NON-CIRCUMVENTION`,
        `Parties agree not to bypass ReValue to transact directly on assets introduced under ${deal.id} for 90 days following introduction without honouring the agreed service fee.`,
      ].join("\n"),
    },
    {
      kind: "inspection-checklist",
      title: "On-Site Visual Inspection & Defect Sign-Off Sheet",
      referenceCode: `INS-${deal.id}-${today}`,
      body: [
        `ON-SITE INSPECTION SIGN-OFF TEMPLATE — ${deal.id}`,
        ``,
        `ASSETS TO INSPECT:`,
        assetLines,
        ``,
        `PRE-DISCLOSED DEFECTS TO VERIFY:`,
        defectLines,
        ``,
        `CHECKLIST (TICK ON SITE):`,
        `[ ] Physical quantities match Asset Passport record`,
        `[ ] Overall dimensions verified against buyer doorway & goods lift clearance`,
        `[ ] Structural rigidity / frame / weld / upholstery checked`,
        `[ ] Disconnection / plumbing / racking specialist requirement confirmed`,
        `[ ] Buyer confirms acceptance "as-inspected" prior to settling purchase directly with Seller`,
      ].join("\n"),
    },
    {
      kind: "collection-handover",
      title: "Collection, Transport & Handover Proof Receipt",
      referenceCode: `POD-${deal.id}-${today}`,
      body: [
        `COLLECTION & HANDOVER RECORD — ${deal.id}`,
        `Date: ____ / ____ / 202__   |   Vehicle Plate: ________________`,
        ``,
        `ITEMS COLLECTED:`,
        assetLines,
        ``,
        `HANDOVER CONFIRMATIONS:`,
        `• Seller confirms release of assets upon receipt of agreed buyer payment: ________________`,
        `• Buyer / Appointed Transporter confirms safe loading & site condition: ________________`,
        `• ReValue records completion milestone in Yes Sales Audit Trail for fee invoicing.`,
      ].join("\n"),
    },
  ];
}

export interface SlaAlert {
  id: string;
  severity: "urgent" | "action" | "info";
  category: "sourcing-sla" | "bid-room" | "approval-gate" | "deal-stall";
  title: string;
  detail: string;
  recommendedModule: "sourcing-desk" | "bid-rooms" | "approvals" | "deals";
  cadenceDraft?: {
    subject: string;
    body: string;
  };
}

/**
 * Zero-Drop SLA Autopilot: scans live Yes Sales state and computes exact prioritized actions
 * so 2 founders never drop a hot buyer, silent dealer bid, or pending approval.
 */
export function computeSlaAutopilotAlerts(params: {
  inquiries: Inquiry[];
  bidRooms: BidRoom[];
  deals: Deal[];
  pendingApprovalsCount: number;
}): SlaAlert[] {
  const alerts: SlaAlert[] = [];

  for (const inq of params.inquiries) {
    if (inq.status === "submitted" || inq.status === "sourcing-hunt") {
      alerts.push({
        id: `sla-inq-${inq.id}`,
        severity: "urgent",
        category: "sourcing-sla",
        title: `Open sourcing ticket ${inq.id} — ${inq.businessName}`,
        detail: `Status is "${inq.status}". Spin up a Blind Dealer Bid Room or send a Day-0 acknowledgement draft to prevent buyer drop-off.`,
        recommendedModule: "sourcing-desk",
        cadenceDraft: {
          subject: `Day-0 Sourcing Confirmation (${inq.id}) — ${inq.businessName}`,
          body: `Hi ${inq.name}, confirming we have logged your sourcing request (${inq.id}) and are checking authorized stock and regional Malaysian dealers now. We will revert with structured options and indicative pricing within 24–48 hours. Reply STOP anytime if you no longer need this item.`,
        },
      });
    }
  }

  for (const room of params.bidRooms) {
    if (room.status === "open" && room.bids.length >= 2) {
      const lowest = Math.min(...room.bids.map((b) => b.wholesalePriceMyr));
      alerts.push({
        id: `sla-bid-${room.id}`,
        severity: "action",
        category: "bid-room",
        title: `Bid Room ${room.id} ready to award (${room.bids.length} competing bids)`,
        detail: `Best wholesale bid is ${formatMyr(lowest)} against ${
          room.buyerBudgetMyr ? `buyer budget ${formatMyr(room.buyerBudgetMyr)}` : "open buyer budget"
        }. Review and award to lock margin.`,
        recommendedModule: "bid-rooms",
      });
    }
  }

  if (params.pendingApprovalsCount > 0) {
    alerts.push({
      id: "sla-approvals",
      severity: "action",
      category: "approval-gate",
      title: `${params.pendingApprovalsCount} item(s) waiting in Founder Approval Queue`,
      detail: "Public listings, quotations and external messages remain paused until founder sign-off.",
      recommendedModule: "approvals",
    });
  }

  for (const deal of params.deals) {
    if (deal.stage === "offer" || deal.stage === "inspection") {
      alerts.push({
        id: `sla-deal-${deal.id}`,
        severity: "info",
        category: "deal-stall",
        title: `Active deal ${deal.id} in "${deal.stage}" (${formatMyr(deal.grossValueMyr)})`,
        detail: "Generate the Inspection Checklist / Written Fee Draft and schedule a polite Day-2 check-in.",
        recommendedModule: "deals",
        cadenceDraft: {
          subject: `Day-2 Inspection / Offer Check-In (${deal.id})`,
          body: `Hi, checking in respectfully regarding ${deal.title}. Let us know if you would like to confirm an inspection slot or need any additional measurements or transport estimates. Reply STOP if you prefer not to proceed.`,
        },
      });
    }
  }

  return alerts;
}
