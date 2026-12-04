import type { MalaysiaRegion, SectorId } from "@/domain/types";

/**
 * Malaysia Commercial Asset Price Index, 5-Year Residual Depreciation Curves & Interstate
 * Arbitrage Model (Illustrative Demonstration Model — Ritchie Bros. / Rouse Analytics pattern).
 */

export interface SectorIndexSeries {
  sector: SectorId;
  label: string;
  liquidityScore: number; // 0-100 resale velocity
  typicalTurnoverDays: number;
  /** Percentage of new Malaysian commercial retail retained at Year 0, 1, 2, 3, 4, 5 */
  residualCurvePct: [number, number, number, number, number, number];
  peakDemandHubs: string[];
  supplySurplusHubs: string[];
  arbitrageExample: {
    asset: string;
    originHub: string;
    originRegion: MalaysiaRegion;
    originWholesaleMyr: number;
    destinationHub: string;
    destinationRegion: MalaysiaRegion;
    destinationResaleMyr: number;
    interstateLorryMyr: number;
    netSpreadMyr: number;
  };
}

export const MALAYSIA_ASSET_INDEX: SectorIndexSeries[] = [
  {
    sector: "kitchen-cold-chain",
    label: "Stainless Kitchen & Cold Chain",
    liquidityScore: 91,
    typicalTurnoverDays: 9,
    residualCurvePct: [100, 74, 64, 56, 50, 45],
    peakDemandHubs: ["Penang", "Johor Bahru", "Kuantan", "Kota Kinabalu"],
    supplySurplusHubs: ["Klang Valley (Kepong / Shah Alam / PJ)"],
    arbitrageExample: {
      asset: "4× Stainless 150cm worktables + 4-door upright chiller bundle",
      originHub: "Kepong / Shah Alam",
      originRegion: "klang-valley",
      originWholesaleMyr: 3600,
      destinationHub: "George Town, Penang",
      destinationRegion: "penang-northern",
      destinationResaleMyr: 5600,
      interstateLorryMyr: 750,
      netSpreadMyr: 1250,
    },
  },
  {
    sector: "fb-cafe",
    label: "F&B & Café Front-of-House",
    liquidityScore: 84,
    typicalTurnoverDays: 14,
    residualCurvePct: [100, 68, 55, 46, 38, 32],
    peakDemandHubs: ["Bangsar / Damansara", "George Town", "Johor Bahru", "Ipoh"],
    supplySurplusHubs: ["Klang Valley Mall & Shophouse Turnovers"],
    arbitrageExample: {
      asset: "Complete 36-seat café lot (24 chairs, 8 marble tables, service counter)",
      originHub: "Bangsar, KL",
      originRegion: "klang-valley",
      originWholesaleMyr: 6800,
      destinationHub: "Johor Bahru, Johor",
      destinationRegion: "johor-southern",
      destinationResaleMyr: 9800,
      interstateLorryMyr: 850,
      netSpreadMyr: 2150,
    },
  },
  {
    sector: "warehouse-logistics",
    label: "Warehouse Racking & Handling",
    liquidityScore: 88,
    typicalTurnoverDays: 11,
    residualCurvePct: [100, 78, 70, 63, 57, 52],
    peakDemandHubs: ["Klang / Shah Alam", "Batu Kawan (Penang)", "Pasir Gudang (JB)"],
    supplySurplusHubs: ["3PL Contract Expiries (Shah Alam / Klang)"],
    arbitrageExample: {
      asset: "6 bays selective pallet racking + 2 hydraulic pallet jacks",
      originHub: "Port Klang, Selangor",
      originRegion: "klang-valley",
      originWholesaleMyr: 6400,
      destinationHub: "Pasir Gudang, Johor",
      destinationRegion: "johor-southern",
      destinationResaleMyr: 9200,
      interstateLorryMyr: 950,
      netSpreadMyr: 1850,
    },
  },
  {
    sector: "retail-minimart",
    label: "Retail Gondolas & Display Chillers",
    liquidityScore: 82,
    typicalTurnoverDays: 16,
    residualCurvePct: [100, 70, 58, 49, 42, 36],
    peakDemandHubs: ["Suburban Selangor", "Seremban / Melaka", "Kuantan", "Kuching"],
    supplySurplusHubs: ["Klang Valley Convenience & Grocer Refits"],
    arbitrageExample: {
      asset: "8 double-sided gondola bays + 2-door glass showcase chiller",
      originHub: "Ampang, Selangor",
      originRegion: "klang-valley",
      originWholesaleMyr: 4100,
      destinationHub: "Kuantan, Pahang",
      destinationRegion: "east-coast",
      destinationResaleMyr: 6200,
      interstateLorryMyr: 780,
      netSpreadMyr: 1320,
    },
  },
  {
    sector: "office-workspace",
    label: "Office Benching & Ergonomic Seating",
    liquidityScore: 76,
    typicalTurnoverDays: 19,
    residualCurvePct: [100, 62, 48, 39, 32, 26],
    peakDemandHubs: ["Cyberjaya / Bangsar South", "Bayan Lepas", "Iskandar Puteri"],
    supplySurplusHubs: ["KLCC / PJ Corporate Consolidations"],
    arbitrageExample: {
      asset: "16-position benching cluster + 16 mesh chairs + meeting set",
      originHub: "Cyberjaya, Selangor",
      originRegion: "klang-valley",
      originWholesaleMyr: 5200,
      destinationHub: "Bayan Lepas, Penang",
      destinationRegion: "penang-northern",
      destinationResaleMyr: 7900,
      interstateLorryMyr: 880,
      netSpreadMyr: 1820,
    },
  },
];

export interface HeadcountLeverageModel {
  monthlyDeals: number;
  traditionalStaffNeeded: number;
  revalueFoundersNeeded: number;
  staffAvoided: number;
  annualPayrollSavedMyr: number;
  hoursPerDealTraditional: number;
  hoursPerDealRevalue: number;
  efficiencyMultiplier: number;
}

/**
 * Transparent operational leverage calculator comparing manual Malaysian B2B equipment
 * brokerage staffing vs. ReValue × Yes Sales automated workflows.
 */
export function computeHeadcountLeverage(monthlyDeals: number): HeadcountLeverageModel {
  const safeDeals = Math.max(5, Math.min(300, monthlyDeals));
  const hoursPerDealTraditional = 14.5; // manual calls, photo chasing, spec typing, negotiations, docs
  const hoursPerDealRevalue = 2.1; // WhatsApp NLP + Blind Bid Room + Auto Deal Pack + SLA Autopilot

  const totalMonthlyHoursTrad = safeDeals * hoursPerDealTraditional;
  const totalMonthlyHoursRev = safeDeals * hoursPerDealRevalue;

  const traditionalStaffNeeded = Math.max(4, Math.ceil(totalMonthlyHoursTrad / 145));
  const revalueFoundersNeeded = Math.max(2, Math.ceil(totalMonthlyHoursRev / 145));
  const staffAvoided = Math.max(0, traditionalStaffNeeded - revalueFoundersNeeded);

  // Illustrative Malaysian SME loaded cost per commercial ops/sales hire (~RM 4,800/mo incl. EPF/SOCSO)
  const annualPayrollSavedMyr = staffAvoided * 4800 * 12;

  return {
    monthlyDeals: safeDeals,
    traditionalStaffNeeded,
    revalueFoundersNeeded,
    staffAvoided,
    annualPayrollSavedMyr,
    hoursPerDealTraditional,
    hoursPerDealRevalue,
    efficiencyMultiplier: Number((hoursPerDealTraditional / hoursPerDealRevalue).toFixed(1)),
  };
}
