import { afterAll, describe, expect, it } from "vitest";
import {
  MALAYSIA_ASSET_INDEX,
  computeHeadcountLeverage,
} from "@/domain/ai-engine/market-index";
import {
  computeSlaAutopilotAlerts,
  generateDealDocumentPack,
} from "@/domain/ai-engine/deal-automation";
import {
  createSessionToken,
  verifyFounderCredentials,
  verifySessionToken,
} from "@/server/auth/founder-session";
import { operationsRepo, repository } from "@/server/repositories/local-demo-repository";

afterAll(async () => {
  await repository.resetDemoStore();
});

describe("Enterprise Marketplace Infrastructure (Bid Rooms, Price Index, Deal Packs & SLA Autopilot)", () => {
  it("1. Blind Multi-Dealer Reverse-Bid Room creates room, accepts competing bids, and awards into approval-gated Deal + Quotation", async () => {
    await repository.resetDemoStore();

    const created = await repository.createBidRoom({
      inquiryId: "INQ-701",
      title: "6× Heavy-Duty Stainless Prep Tables (180cm)",
      sector: "kitchen-cold-chain",
      targetRegion: "penang-northern",
      targetQuantity: 6,
      buyerBudgetMyr: 4800,
      anonymizedSpec:
        "304 stainless steel, undershelf, 1800×700mm, delivery to George Town preferred.",
      actor: "Founder A",
    });

    expect(created.id).toMatch(/^BID-/);
    expect(created.status).toBe("open");
    expect(created.bids).toHaveLength(0);

    const bidHigh = await repository.submitDealerBid({
      bidRoomId: created.id,
      dealerName: "Northern Catering Yard (Demo)",
      dealerArea: "Butterworth, Penang",
      wholesalePriceMyr: 3900,
      turnaroundDays: 3,
      includesTransport: true,
      conditionClaim: "good",
      notes: "Ready for loading.",
    });
    expect(bidHigh).not.toBeNull();

    const bidBest = await repository.submitDealerBid({
      bidRoomId: created.id,
      dealerName: "Kepong Steel Hub (Demo)",
      dealerArea: "Kepong, KL",
      wholesalePriceMyr: 3450,
      turnaroundDays: 4,
      includesTransport: false,
      conditionClaim: "excellent",
      notes: "304 grade verified, clean welds.",
    });
    expect(bidBest).not.toBeNull();

    const fetched = await repository.getBidRoomById(created.id);
    expect(fetched?.bids).toHaveLength(2);

    const awardResult = await repository.awardBidRoom({
      bidRoomId: created.id,
      bidId: bidBest!.id,
      buyerQuoteMyr: 4500,
      actor: "Founder A",
    });

    expect(awardResult).not.toBeNull();
    expect(awardResult!.room.status).toBe("awarded");
    expect(awardResult!.room.awardedBidId).toBe(bidBest!.id);
    expect(awardResult!.deal.grossValueMyr).toBe(4500);
    expect(awardResult!.deal.stage).toBe("offer");
    // Net spread RM 1,050 / RM 4,500 = 0.233
    expect(awardResult!.deal.feeRate).toBeCloseTo(1050 / 4500, 2);
    expect(awardResult!.approval.subjectType).toBe("quotation");
    expect(awardResult!.approval.decision).toBe("pending");

    // Once awarded, subsequent late dealer bids must be rejected.
    const lateBid = await repository.submitDealerBid({
      bidRoomId: created.id,
      dealerName: "Late Dealer (Demo)",
      dealerArea: "Ipoh, Perak",
      wholesalePriceMyr: 3100,
      turnaroundDays: 5,
      includesTransport: false,
      conditionClaim: "good",
      notes: "Too late.",
    });
    expect(lateBid).toBeNull();

    const snapshot = await repository.getWorkspaceSnapshot();
    expect(snapshot.quotations.some((q) => q.dealId === awardResult!.deal.id)).toBe(true);
    expect(snapshot.commissions.some((c) => c.dealId === awardResult!.deal.id && c.amountMyr === 1050)).toBe(true);
    expect(snapshot.auditEvents.some((e) => e.action === "bid-room.awarded" && e.subjectId === created.id)).toBe(true);
  });

  it("2. Malaysia Commercial Asset Price Index curves decrease monotonically and reconcile net interstate arbitrage", () => {
    expect(MALAYSIA_ASSET_INDEX).toHaveLength(5);

    for (const series of MALAYSIA_ASSET_INDEX) {
      expect(series.liquidityScore).toBeGreaterThanOrEqual(70);
      expect(series.liquidityScore).toBeLessThanOrEqual(100);
      expect(series.residualCurvePct).toHaveLength(6);
      expect(series.residualCurvePct[0]).toBe(100);

      for (let i = 1; i < series.residualCurvePct.length; i++) {
        expect(series.residualCurvePct[i]!).toBeLessThan(series.residualCurvePct[i - 1]!);
      }

      const arb = series.arbitrageExample;
      expect(arb.destinationResaleMyr - arb.originWholesaleMyr - arb.interstateLorryMyr).toBe(
        arb.netSpreadMyr,
      );
      expect(arb.netSpreadMyr).toBeGreaterThan(1000);
    }
  });

  it("3. Headcount Leverage OS quantifies employee compression for 2 founders vs manual brokerage", () => {
    const at40Deals = computeHeadcountLeverage(40);
    expect(at40Deals.monthlyDeals).toBe(40);
    expect(at40Deals.traditionalStaffNeeded).toBeGreaterThanOrEqual(4);
    expect(at40Deals.revalueFoundersNeeded).toBe(2);
    expect(at40Deals.staffAvoided).toBe(at40Deals.traditionalStaffNeeded - 2);
    expect(at40Deals.annualPayrollSavedMyr).toBe(at40Deals.staffAvoided * 4800 * 12);
    expect(at40Deals.efficiencyMultiplier).toBeGreaterThanOrEqual(6);

    const at140Deals = computeHeadcountLeverage(140);
    expect(at140Deals.traditionalStaffNeeded).toBeGreaterThan(at140Deals.revalueFoundersNeeded);
    expect(at140Deals.staffAvoided).toBeGreaterThanOrEqual(10);
  });

  it("4. 1-Click Automated Deal Pack emits 4 compliance-watermarked templates with linked asset disclosures", async () => {
    await repository.resetDemoStore();
    const snapshot = await operationsRepo.getWorkspaceSnapshot();
    const deal = snapshot.deals[0]!;
    const linkedAssets = snapshot.assets.filter((a) => deal.assetIds.includes(a.id));

    const pack = generateDealDocumentPack(deal, linkedAssets);
    expect(pack).toHaveLength(4);
    expect(pack.map((d) => d.kind)).toEqual([
      "indicative-quotation",
      "fee-agreement-draft",
      "inspection-checklist",
      "collection-handover",
    ]);

    expect(pack[0]!.body).toContain("DRAFT TEMPLATE — REQUIRES FOUNDER APPROVAL BEFORE ISSUE");
    expect(pack[0]!.body).toContain(deal.id);
    expect(pack[1]!.body).toContain("OBTAIN QUALIFIED MALAYSIAN LEGAL REVIEW");
    expect(pack[1]!.body).toContain("NON-CIRCUMVENTION");
    expect(pack[2]!.body).toContain("PRE-DISCLOSED DEFECTS TO VERIFY");
    expect(pack[3]!.body).toContain("COLLECTION & HANDOVER RECORD");
  });

  it("5. Zero-Drop SLA Autopilot flags open sourcing tickets, multi-bid rooms, pending approvals & stalled deals", async () => {
    await repository.resetDemoStore();
    const snapshot = await operationsRepo.getWorkspaceSnapshot();
    const pendingApprovalsCount = snapshot.approvals.filter((a) => a.decision === "pending").length;

    const alerts = computeSlaAutopilotAlerts({
      inquiries: snapshot.inquiries,
      bidRooms: snapshot.bidRooms,
      deals: snapshot.deals,
      pendingApprovalsCount,
    });

    expect(alerts.length).toBeGreaterThanOrEqual(3);
    expect(alerts.some((a) => a.category === "bid-room" && a.recommendedModule === "bid-rooms")).toBe(
      true,
    );
    expect(
      alerts.some((a) => a.category === "approval-gate" && a.recommendedModule === "approvals"),
    ).toBe(true);
    expect(alerts.some((a) => a.category === "deal-stall" && Boolean(a.cadenceDraft))).toBe(true);
  });

  it("6. Yes Sales Founder Auth verifies valid founder credentials, signs HMAC tokens, and rejects tampered tokens", () => {
    const valid = verifyFounderCredentials("founder-a@revalue.my", "ReValueFounderA!2026");
    expect(valid).not.toBeNull();
    expect(valid?.name).toBe("Founder A");

    const wrong = verifyFounderCredentials("founder-a@revalue.my", "wrong-password");
    expect(wrong).toBeNull();

    const token = createSessionToken(valid!);
    const decoded = verifySessionToken(token);
    expect(decoded?.email).toBe("founder-a@revalue.my");
    expect(decoded?.name).toBe("Founder A");

    const tampered = `${token.slice(0, -4)}XXXX`;
    expect(verifySessionToken(tampered)).toBeNull();
  });
});
