export const OFFICIAL_CII_TABLE: Record<string, number> = {
  '2001-02': 100,
  '2002-03': 105,
  '2003-04': 109,
  '2004-05': 113,
  '2005-06': 117,
  '2006-07': 122,
  '2007-08': 129,
  '2008-09': 137,
  '2009-10': 148,
  '2010-11': 167,
  '2011-12': 184,
  '2012-13': 200,
  '2013-14': 220,
  '2014-15': 240,
  '2015-16': 254,
  '2016-17': 264,
  '2017-18': 272,
  '2018-19': 280,
  '2019-20': 289,
  '2020-21': 301,
  '2021-22': 317,
  '2022-23': 331,
  '2023-24': 348,
  '2024-25': 363,
};

export const PURCHASE_FY_OPTIONS = Object.keys(OFFICIAL_CII_TABLE);

export interface SaleFYOption {
  fy: string;
  defaultCII: number;
  note: string;
}

export const SALE_FY_OPTIONS: SaleFYOption[] = [
  { fy: '2024-25', defaultCII: 363, note: 'Notified CII: 363' },
  { fy: '2025-26', defaultCII: 363, note: 'Editable CII (pre-filled at 363)' },
  { fy: '2026-27', defaultCII: 363, note: 'Editable CII (pre-filled at 363)' },
];

export type PurchaseDateWindow = 'before_cutoff' | 'on_or_after_cutoff';

export interface PropertyTaxInputs {
  purchaseWindow: PurchaseDateWindow;
  purchaseFY: string;
  saleFY: string;
  saleCII: number;
  purchasePrice: number;
  salePrice: number;
  includeCess: boolean;
}

export interface PropertyOptionResult {
  costBasis: number;
  gain: number;
  baseTax: number;
  cess: number;
  totalTax: number;
  netProceeds: number;
  effectiveRateOnGain: number;
}

export interface PropertyComparisonResult {
  purchaseCII: number;
  saleCII: number;
  optionA: PropertyOptionResult;
  optionB: PropertyOptionResult;
  bestOption: 'A' | 'B' | 'equal';
  savings: number;
}

export function calculatePropertyLTCG(inputs: PropertyTaxInputs): PropertyComparisonResult {
  const purchaseCII = OFFICIAL_CII_TABLE[inputs.purchaseFY] ?? 363;
  const safeSaleCII = inputs.saleCII > 0 ? inputs.saleCII : 363;
  const cessMultiplier = inputs.includeCess ? 0.04 : 0;

  // Option A: New Rule — 12.5% Without Indexation
  const gainA = inputs.salePrice - inputs.purchasePrice;
  const baseTaxA = gainA > 0 ? gainA * 0.125 : 0;
  const cessA = baseTaxA * cessMultiplier;
  const totalTaxA = baseTaxA + cessA;

  // Option B: Old Rule — 20% With Indexation
  const indexedCost = inputs.purchasePrice * (safeSaleCII / purchaseCII);
  const gainB = inputs.salePrice - indexedCost;
  const baseTaxB = gainB > 0 ? gainB * 0.2 : 0;
  const cessB = baseTaxB * cessMultiplier;
  const totalTaxB = baseTaxB + cessB;

  const optionA: PropertyOptionResult = {
    costBasis: inputs.purchasePrice,
    gain: gainA,
    baseTax: baseTaxA,
    cess: cessA,
    totalTax: totalTaxA,
    netProceeds: inputs.salePrice - totalTaxA,
    effectiveRateOnGain: gainA > 0 ? (totalTaxA / gainA) * 100 : 0,
  };

  const optionB: PropertyOptionResult = {
    costBasis: indexedCost,
    gain: gainB,
    baseTax: baseTaxB,
    cess: cessB,
    totalTax: totalTaxB,
    netProceeds: inputs.salePrice - totalTaxB,
    effectiveRateOnGain: gainA > 0 ? (totalTaxB / gainA) * 100 : 0,
  };

  let bestOption: 'A' | 'B' | 'equal' = 'equal';
  let savings = 0;

  if (inputs.purchaseWindow === 'before_cutoff') {
    const roundedA = Math.round(totalTaxA);
    const roundedB = Math.round(totalTaxB);
    if (roundedA < roundedB) {
      bestOption = 'A';
      savings = totalTaxB - totalTaxA;
    } else if (roundedB < roundedA) {
      bestOption = 'B';
      savings = totalTaxA - totalTaxB;
    }
  } else {
    bestOption = 'A';
  }

  return {
    purchaseCII,
    saleCII: safeSaleCII,
    optionA,
    optionB,
    bestOption,
    savings,
  };
}

// --- Tab 2: Stocks & Mutual Funds ---

export type EquityAssetCategory = 'listed_equity' | 'debt_mf' | 'gold_hybrid_mf';
export type HoldingDuration = 'short_term' | 'long_term';
export type StocksInputMode = 'buy_sell' | 'direct_gain';

export interface StocksTaxInputs {
  assetCategory: EquityAssetCategory;
  holdingDuration: HoldingDuration;
  inputMode: StocksInputMode;
  buyValue: number;
  sellValue: number;
  directProfit: number;
  ltcgExemptionAvailable: number; // default 125000
  slabRate: number; // percentage e.g. 30
  includeCess: boolean;
}

export interface StocksTaxResult {
  capitalGain: number;
  classificationLabel: string;
  holdingThresholdLabel: string;
  sectionCode: string;
  taxRatePercent: number;
  exemptionApplied: number;
  taxableGain: number;
  baseTax: number;
  cess: number;
  totalTax: number;
  netProfit: number;
  effectiveTaxRate: number;
  // Optional insight if equity STCG -> what LTCG tax would have been
  ltcgComparisonTax: number | null;
  potentialSavingsIfLongTerm: number;
}

export function calculateStocksTax(inputs: StocksTaxInputs): StocksTaxResult {
  const capitalGain =
    inputs.inputMode === 'direct_gain'
      ? inputs.directProfit
      : inputs.sellValue - inputs.buyValue;
  const cessMultiplier = inputs.includeCess ? 0.04 : 0;

  let classificationLabel = '';
  let holdingThresholdLabel = '';
  let sectionCode = '';
  let taxRatePercent = 0;
  let exemptionApplied = 0;

  if (inputs.assetCategory === 'listed_equity') {
    holdingThresholdLabel = 'LTCG > 12 months · STCG ≤ 12 months';
    if (inputs.holdingDuration === 'short_term') {
      classificationLabel = 'Short-Term Capital Gain (STCG)';
      sectionCode = 'Section 111A';
      taxRatePercent = 20;
      exemptionApplied = 0;
    } else {
      classificationLabel = 'Long-Term Capital Gain (LTCG)';
      sectionCode = 'Section 112A';
      taxRatePercent = 12.5;
      exemptionApplied = capitalGain > 0 ? Math.min(capitalGain, Math.max(0, inputs.ltcgExemptionAvailable)) : 0;
    }
  } else if (inputs.assetCategory === 'debt_mf') {
    holdingThresholdLabel = 'Always taxed at slab rate (bought on/after 1 Apr 2023)';
    classificationLabel = 'Deemed Short-Term Capital Gain';
    sectionCode = 'Section 50AA';
    taxRatePercent = inputs.slabRate;
    exemptionApplied = 0;
  } else {
    holdingThresholdLabel = 'LTCG > 24 months · STCG ≤ 24 months';
    if (inputs.holdingDuration === 'short_term') {
      classificationLabel = 'Short-Term Capital Gain (STCG)';
      sectionCode = 'Income Tax Slab';
      taxRatePercent = inputs.slabRate;
      exemptionApplied = 0;
    } else {
      classificationLabel = 'Long-Term Capital Gain (LTCG)';
      sectionCode = 'Section 112 (No Indexation)';
      taxRatePercent = 12.5;
      exemptionApplied = 0;
    }
  }

  const taxableGain = capitalGain > 0 ? Math.max(0, capitalGain - exemptionApplied) : 0;
  const baseTax = taxableGain * (taxRatePercent / 100);
  const cess = baseTax * cessMultiplier;
  const totalTax = baseTax + cess;
  const netProfit = capitalGain - totalTax;
  const effectiveTaxRate = capitalGain > 0 ? (totalTax / capitalGain) * 100 : 0;

  let ltcgComparisonTax: number | null = null;
  let potentialSavingsIfLongTerm = 0;

  if (inputs.assetCategory === 'listed_equity' && inputs.holdingDuration === 'short_term' && capitalGain > 0) {
    const ltcgExemption = Math.min(capitalGain, Math.max(0, inputs.ltcgExemptionAvailable));
    const ltcgTaxable = Math.max(0, capitalGain - ltcgExemption);
    const ltcgBase = ltcgTaxable * 0.125;
    ltcgComparisonTax = ltcgBase + ltcgBase * cessMultiplier;
    potentialSavingsIfLongTerm = Math.max(0, totalTax - ltcgComparisonTax);
  }

  return {
    capitalGain,
    classificationLabel,
    holdingThresholdLabel,
    sectionCode,
    taxRatePercent,
    exemptionApplied,
    taxableGain,
    baseTax,
    cess,
    totalTax,
    netProfit,
    effectiveTaxRate,
    ltcgComparisonTax,
    potentialSavingsIfLongTerm,
  };
}

// --- Tab 3: Crypto (VDA) ---

export interface CryptoTaxInputs {
  buyPrice: number;
  sellPrice: number;
  applyTDS: boolean;
  includeCess: boolean;
}

export interface CryptoTaxResult {
  netGain: number;
  isLoss: boolean;
  taxableGain: number;
  baseTax: number; // 30% flat u/s 115BBH
  cess: number; // 4%
  totalTaxLiability: number;
  tdsDeducted: number; // 1% u/s 194S on Sell Price
  balancePayableAtITR: number; // positive = pay more, negative = refund claimable
  netProfitAfterTax: number;
  effectiveRateOnGain: number;
}

export function calculateCryptoTax(inputs: CryptoTaxInputs): CryptoTaxResult {
  const netGain = inputs.sellPrice - inputs.buyPrice;
  const isLoss = netGain <= 0;
  const taxableGain = netGain > 0 ? netGain : 0;

  const baseTax = taxableGain * 0.3;
  const cess = inputs.includeCess ? baseTax * 0.04 : 0;
  const totalTaxLiability = baseTax + cess;

  const tdsDeducted = inputs.applyTDS && inputs.sellPrice > 0 ? inputs.sellPrice * 0.01 : 0;
  const balancePayableAtITR = totalTaxLiability - tdsDeducted;
  const netProfitAfterTax = netGain - totalTaxLiability;
  const effectiveRateOnGain = netGain > 0 ? (totalTaxLiability / netGain) * 100 : 0;

  return {
    netGain,
    isLoss,
    taxableGain,
    baseTax,
    cess,
    totalTaxLiability,
    tdsDeducted,
    balancePayableAtITR,
    netProfitAfterTax,
    effectiveRateOnGain,
  };
}
