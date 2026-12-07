export type USFilingStatus = 'single' | 'married_jointly';
export type USHoldingDuration = 'long_term' | 'short_term';

interface TaxBracket {
  upTo: number;
  rate: number; // decimal e.g. 0.15
}

// 2026 US Federal Long-Term Capital Gains Tax Brackets
const US_LTCG_BRACKETS: Record<USFilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 49_450, rate: 0 },
    { upTo: 545_500, rate: 0.15 },
    { upTo: Infinity, rate: 0.2 },
  ],
  married_jointly: [
    { upTo: 98_900, rate: 0 },
    { upTo: 613_700, rate: 0.15 },
    { upTo: Infinity, rate: 0.2 },
  ],
};

// 2026 US Federal Ordinary Income Tax Brackets (used for Short-Term Capital Gains)
const US_ORDINARY_BRACKETS: Record<USFilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 12_400, rate: 0.1 },
    { upTo: 50_400, rate: 0.12 },
    { upTo: 105_700, rate: 0.22 },
    { upTo: 201_775, rate: 0.24 },
    { upTo: 256_225, rate: 0.32 },
    { upTo: 640_600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married_jointly: [
    { upTo: 24_800, rate: 0.1 },
    { upTo: 100_800, rate: 0.12 },
    { upTo: 211_400, rate: 0.22 },
    { upTo: 403_550, rate: 0.24 },
    { upTo: 512_450, rate: 0.32 },
    { upTo: 768_700, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

function computeStackedBracketTax(
  baseIncome: number,
  taxableGain: number,
  brackets: TaxBracket[]
): {
  totalTax: number;
  zeroRatePortion: number;
  marginalRatePercent: number;
  effectiveRatePercent: number;
} {
  if (taxableGain <= 0) {
    return {
      totalTax: 0,
      zeroRatePortion: 0,
      marginalRatePercent: 0,
      effectiveRatePercent: 0,
    };
  }

  const safeIncome = Math.max(0, baseIncome);
  const endTotal = safeIncome + taxableGain;

  let prevCap = 0;
  let totalTax = 0;
  let zeroRatePortion = 0;
  let marginalRatePercent = brackets[0].rate * 100;

  for (const bracket of brackets) {
    const sliceStart = Math.max(prevCap, safeIncome);
    const sliceEnd = Math.min(bracket.upTo, endTotal);

    if (sliceEnd > sliceStart) {
      const sliceAmount = sliceEnd - sliceStart;
      totalTax += sliceAmount * bracket.rate;
      if (bracket.rate === 0) {
        zeroRatePortion += sliceAmount;
      }
      marginalRatePercent = bracket.rate * 100;
    }

    prevCap = bracket.upTo;
    if (endTotal <= bracket.upTo) {
      break;
    }
  }

  const effectiveRatePercent = (totalTax / taxableGain) * 100;

  return {
    totalTax,
    zeroRatePortion,
    marginalRatePercent,
    effectiveRatePercent,
  };
}

export function getUSLongTermRateLabel(
  filingStatus: USFilingStatus,
  annualIncome: number
): string {
  const brackets = US_LTCG_BRACKETS[filingStatus];
  const safeIncome = Math.max(0, annualIncome);
  for (const b of brackets) {
    if (safeIncome < b.upTo) {
      return `${Math.round(b.rate * 100)}%`;
    }
  }
  return '20%';
}

export function getUSShortTermMarginalLabel(
  filingStatus: USFilingStatus,
  annualIncome: number
): string {
  const brackets = US_ORDINARY_BRACKETS[filingStatus];
  const safeIncome = Math.max(0, annualIncome);
  for (const b of brackets) {
    if (safeIncome < b.upTo) {
      return `${Math.round(b.rate * 100)}%`;
    }
  }
  return '37%';
}

// --- US Property ---

export interface USPropertyInputs {
  holdingDuration: USHoldingDuration;
  buyPrice: number;
  sellPrice: number;
  isPrimaryHome: boolean;
}

export interface USAssetTaxResult {
  totalProfit: number;
  homeExclusionApplied: number;
  taxFreeAmount: number;
  taxableProfit: number;
  totalTax: number;
  moneyYouKeep: number;
  effectiveRatePercent: number;
  marginalRatePercent: number;
  zeroBracketPortion: number;
  longTermComparisonTax: number | null;
  potentialSavingsIfLongTerm: number;
}

export function calculateUSPropertyTax(
  inputs: USPropertyInputs,
  filingStatus: USFilingStatus,
  annualIncome: number
): USAssetTaxResult {
  const totalProfit = inputs.sellPrice - inputs.buyPrice;
  if (totalProfit <= 0) {
    return {
      totalProfit,
      homeExclusionApplied: 0,
      taxFreeAmount: 0,
      taxableProfit: 0,
      totalTax: 0,
      moneyYouKeep: inputs.sellPrice,
      effectiveRatePercent: 0,
      marginalRatePercent: 0,
      zeroBracketPortion: 0,
      longTermComparisonTax: null,
      potentialSavingsIfLongTerm: 0,
    };
  }

  const primaryExclusionLimit = inputs.isPrimaryHome
    ? filingStatus === 'married_jointly'
      ? 500_000
      : 250_000
    : 0;

  const homeExclusionApplied = Math.min(totalProfit, primaryExclusionLimit);
  const taxableAfterExclusion = Math.max(0, totalProfit - homeExclusionApplied);

  const brackets =
    inputs.holdingDuration === 'long_term'
      ? US_LTCG_BRACKETS[filingStatus]
      : US_ORDINARY_BRACKETS[filingStatus];

  const stacked = computeStackedBracketTax(annualIncome, taxableAfterExclusion, brackets);

  let longTermComparisonTax: number | null = null;
  let potentialSavingsIfLongTerm = 0;

  if (inputs.holdingDuration === 'short_term' && taxableAfterExclusion > 0) {
    const ltcgRes = computeStackedBracketTax(
      annualIncome,
      taxableAfterExclusion,
      US_LTCG_BRACKETS[filingStatus]
    );
    longTermComparisonTax = ltcgRes.totalTax;
    potentialSavingsIfLongTerm = Math.max(0, stacked.totalTax - ltcgRes.totalTax);
  }

  const taxFreeAmount = homeExclusionApplied + stacked.zeroRatePortion;

  return {
    totalProfit,
    homeExclusionApplied,
    taxFreeAmount,
    taxableProfit: taxableAfterExclusion,
    totalTax: stacked.totalTax,
    moneyYouKeep: inputs.sellPrice - stacked.totalTax,
    effectiveRatePercent: (stacked.totalTax / totalProfit) * 100,
    marginalRatePercent: stacked.marginalRatePercent,
    zeroBracketPortion: stacked.zeroRatePortion,
    longTermComparisonTax,
    potentialSavingsIfLongTerm,
  };
}

// --- US Stocks & Mutual Funds ---

export interface USStocksInputs {
  holdingDuration: USHoldingDuration;
  inputMode: 'buy_sell' | 'direct_gain';
  buyValue: number;
  sellValue: number;
  directProfit: number;
}

export function calculateUSStocksTax(
  inputs: USStocksInputs,
  filingStatus: USFilingStatus,
  annualIncome: number
): USAssetTaxResult {
  const totalProfit =
    inputs.inputMode === 'direct_gain'
      ? inputs.directProfit
      : inputs.sellValue - inputs.buyValue;

  if (totalProfit <= 0) {
    return {
      totalProfit,
      homeExclusionApplied: 0,
      taxFreeAmount: 0,
      taxableProfit: 0,
      totalTax: 0,
      moneyYouKeep: totalProfit,
      effectiveRatePercent: 0,
      marginalRatePercent: 0,
      zeroBracketPortion: 0,
      longTermComparisonTax: null,
      potentialSavingsIfLongTerm: 0,
    };
  }

  const brackets =
    inputs.holdingDuration === 'long_term'
      ? US_LTCG_BRACKETS[filingStatus]
      : US_ORDINARY_BRACKETS[filingStatus];

  const stacked = computeStackedBracketTax(annualIncome, totalProfit, brackets);

  let longTermComparisonTax: number | null = null;
  let potentialSavingsIfLongTerm = 0;

  if (inputs.holdingDuration === 'short_term') {
    const ltcgRes = computeStackedBracketTax(
      annualIncome,
      totalProfit,
      US_LTCG_BRACKETS[filingStatus]
    );
    longTermComparisonTax = ltcgRes.totalTax;
    potentialSavingsIfLongTerm = Math.max(0, stacked.totalTax - ltcgRes.totalTax);
  }

  return {
    totalProfit,
    homeExclusionApplied: 0,
    taxFreeAmount: stacked.zeroRatePortion,
    taxableProfit: Math.max(0, totalProfit - stacked.zeroRatePortion),
    totalTax: stacked.totalTax,
    moneyYouKeep: totalProfit - stacked.totalTax,
    effectiveRatePercent: stacked.effectiveRatePercent,
    marginalRatePercent: stacked.marginalRatePercent,
    zeroBracketPortion: stacked.zeroRatePortion,
    longTermComparisonTax,
    potentialSavingsIfLongTerm,
  };
}

// --- US Crypto ---

export interface USCryptoInputs {
  holdingDuration: USHoldingDuration;
  buyPrice: number;
  sellPrice: number;
}

export function calculateUSCryptoTax(
  inputs: USCryptoInputs,
  filingStatus: USFilingStatus,
  annualIncome: number
): USAssetTaxResult {
  const totalProfit = inputs.sellPrice - inputs.buyPrice;
  if (totalProfit <= 0) {
    return {
      totalProfit,
      homeExclusionApplied: 0,
      taxFreeAmount: 0,
      taxableProfit: 0,
      totalTax: 0,
      moneyYouKeep: totalProfit,
      effectiveRatePercent: 0,
      marginalRatePercent: 0,
      zeroBracketPortion: 0,
      longTermComparisonTax: null,
      potentialSavingsIfLongTerm: 0,
    };
  }

  const brackets =
    inputs.holdingDuration === 'long_term'
      ? US_LTCG_BRACKETS[filingStatus]
      : US_ORDINARY_BRACKETS[filingStatus];

  const stacked = computeStackedBracketTax(annualIncome, totalProfit, brackets);

  let longTermComparisonTax: number | null = null;
  let potentialSavingsIfLongTerm = 0;

  if (inputs.holdingDuration === 'short_term') {
    const ltcgRes = computeStackedBracketTax(
      annualIncome,
      totalProfit,
      US_LTCG_BRACKETS[filingStatus]
    );
    longTermComparisonTax = ltcgRes.totalTax;
    potentialSavingsIfLongTerm = Math.max(0, stacked.totalTax - ltcgRes.totalTax);
  }

  return {
    totalProfit,
    homeExclusionApplied: 0,
    taxFreeAmount: stacked.zeroRatePortion,
    taxableProfit: Math.max(0, totalProfit - stacked.zeroRatePortion),
    totalTax: stacked.totalTax,
    moneyYouKeep: totalProfit - stacked.totalTax,
    effectiveRatePercent: stacked.effectiveRatePercent,
    marginalRatePercent: stacked.marginalRatePercent,
    zeroBracketPortion: stacked.zeroRatePortion,
    longTermComparisonTax,
    potentialSavingsIfLongTerm,
  };
}

export interface USCombinedMetrics {
  totalCapitalGains: number;
  totalExemptedAmount: number;
  totalEstimatedTax: number;
  effectiveTaxRatePercent: number;
  totalTaxSaved: number;
  netTakeHomeProfit: number;
  propertyTax: number;
  propertyLabel: string;
  stocksTax: number;
  cryptoTax: number;
}

export function computeUSCombinedMetrics(
  propertyInputs: USPropertyInputs,
  stocksInputs: USStocksInputs,
  cryptoInputs: USCryptoInputs,
  filingStatus: USFilingStatus,
  annualIncome: number
): USCombinedMetrics {
  // Stack taxable gains sequentially on top of annualIncome so 0%/15%/20% brackets are never double-counted
  const propRes = calculateUSPropertyTax(propertyInputs, filingStatus, annualIncome);
  const incomeAfterProp =
    annualIncome + Math.max(0, propRes.totalProfit - propRes.homeExclusionApplied);
  const stocksRes = calculateUSStocksTax(stocksInputs, filingStatus, incomeAfterProp);
  const incomeAfterStocks = incomeAfterProp + Math.max(0, stocksRes.totalProfit);
  const cryptoRes = calculateUSCryptoTax(cryptoInputs, filingStatus, incomeAfterStocks);

  const totalCapitalGains =
    propRes.totalProfit + stocksRes.totalProfit + cryptoRes.totalProfit;
  const totalExemptedAmount =
    propRes.taxFreeAmount + stocksRes.taxFreeAmount + cryptoRes.taxFreeAmount;
  const totalEstimatedTax = propRes.totalTax + stocksRes.totalTax + cryptoRes.totalTax;
  const effectiveTaxRatePercent =
    totalCapitalGains > 0 ? (totalEstimatedTax / totalCapitalGains) * 100 : 0;

  // Savings compared to ordinary income tax rate on long-term gains + primary home exclusion tax saved
  let totalTaxSaved = 0;
  if (
    (propertyInputs.holdingDuration === 'long_term' || propertyInputs.isPrimaryHome) &&
    propRes.totalProfit > 0
  ) {
    const ordinaryTax = computeStackedBracketTax(
      annualIncome,
      propRes.totalProfit,
      US_ORDINARY_BRACKETS[filingStatus]
    ).totalTax;
    totalTaxSaved += Math.max(0, ordinaryTax - propRes.totalTax);
  }
  if (stocksInputs.holdingDuration === 'long_term' && stocksRes.totalProfit > 0) {
    const ordinaryTax = computeStackedBracketTax(
      incomeAfterProp,
      stocksRes.totalProfit,
      US_ORDINARY_BRACKETS[filingStatus]
    ).totalTax;
    totalTaxSaved += Math.max(0, ordinaryTax - stocksRes.totalTax);
  }
  if (cryptoInputs.holdingDuration === 'long_term' && cryptoRes.totalProfit > 0) {
    const ordinaryTax = computeStackedBracketTax(
      incomeAfterStocks,
      cryptoRes.totalProfit,
      US_ORDINARY_BRACKETS[filingStatus]
    ).totalTax;
    totalTaxSaved += Math.max(0, ordinaryTax - cryptoRes.totalTax);
  }

  return {
    totalCapitalGains,
    totalExemptedAmount,
    totalEstimatedTax,
    effectiveTaxRatePercent,
    totalTaxSaved,
    netTakeHomeProfit: totalCapitalGains - totalEstimatedTax,
    propertyTax: propRes.totalTax,
    propertyLabel:
      propertyInputs.holdingDuration === 'long_term' ? 'Long-Term' : 'Short-Term',
    stocksTax: stocksRes.totalTax,
    cryptoTax: cryptoRes.totalTax,
  };
}
