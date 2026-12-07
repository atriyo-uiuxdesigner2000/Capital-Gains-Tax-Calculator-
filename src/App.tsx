import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Building2,
  Check,
  Coins,
  Copy,
  DollarSign,
  IndianRupee,
  TrendingUp,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { PropertyCalculator } from './components/PropertyCalculator';
import { StocksCalculator } from './components/StocksCalculator';
import { CryptoCalculator } from './components/CryptoCalculator';
import { USPropertyCalculator } from './components/USPropertyCalculator';
import { USStocksCalculator } from './components/USStocksCalculator';
import { USCryptoCalculator } from './components/USCryptoCalculator';
import {
  AssetTabId,
  CombinedSummaryCard,
  computeCombinedMetrics,
} from './components/CombinedSummaryCard';
import { FaqAccordion } from './components/FaqAccordion';
import {
  CryptoTaxInputs,
  PropertyTaxInputs,
  StocksTaxInputs,
  calculateCryptoTax,
  calculatePropertyLTCG,
  calculateStocksTax,
} from './data/taxRules';
import {
  USCryptoInputs,
  USFilingStatus,
  USPropertyInputs,
  USStocksInputs,
  calculateUSCryptoTax,
  calculateUSPropertyTax,
  calculateUSStocksTax,
  computeUSCombinedMetrics,
} from './data/usTaxRules';
import {
  formatINR,
  formatUSD,
  formatUSGrouping,
  parseCurrencyInput,
} from './utils/indianCurrency';

type CountryCode = 'IN' | 'US';

const INITIAL_PROPERTY_INPUTS: PropertyTaxInputs = {
  purchaseWindow: 'before_cutoff',
  purchaseFY: '2015-16',
  saleFY: '2024-25',
  saleCII: 363,
  purchasePrice: 25_00_000,
  salePrice: 60_00_000,
  includeCess: false,
};

const INITIAL_STOCKS_INPUTS: StocksTaxInputs = {
  assetCategory: 'listed_equity',
  holdingDuration: 'long_term',
  inputMode: 'buy_sell',
  buyValue: 0,
  sellValue: 0,
  directProfit: 0,
  ltcgExemptionAvailable: 1_25_000,
  slabRate: 30,
  includeCess: false,
};

const INITIAL_CRYPTO_INPUTS: CryptoTaxInputs = {
  buyPrice: 0,
  sellPrice: 0,
  applyTDS: true,
  includeCess: false,
};

const CLEARED_PROPERTY_INPUTS: PropertyTaxInputs = {
  purchaseWindow: 'before_cutoff',
  purchaseFY: '2015-16',
  saleFY: '2024-25',
  saleCII: 363,
  purchasePrice: 0,
  salePrice: 0,
  includeCess: false,
};

const CLEARED_STOCKS_INPUTS: StocksTaxInputs = {
  assetCategory: 'listed_equity',
  holdingDuration: 'long_term',
  inputMode: 'buy_sell',
  buyValue: 0,
  sellValue: 0,
  directProfit: 0,
  ltcgExemptionAvailable: 1_25_000,
  slabRate: 30,
  includeCess: false,
};

const CLEARED_CRYPTO_INPUTS: CryptoTaxInputs = {
  buyPrice: 0,
  sellPrice: 0,
  applyTDS: true,
  includeCess: false,
};

// US Default & Cleared States
const INITIAL_US_PROPERTY_INPUTS: USPropertyInputs = {
  holdingDuration: 'long_term',
  buyPrice: 350_000,
  sellPrice: 650_000,
  isPrimaryHome: false,
};

const INITIAL_US_STOCKS_INPUTS: USStocksInputs = {
  holdingDuration: 'long_term',
  inputMode: 'buy_sell',
  buyValue: 0,
  sellValue: 0,
  directProfit: 0,
};

const INITIAL_US_CRYPTO_INPUTS: USCryptoInputs = {
  holdingDuration: 'long_term',
  buyPrice: 0,
  sellPrice: 0,
};

const CLEARED_US_PROPERTY_INPUTS: USPropertyInputs = {
  holdingDuration: 'long_term',
  buyPrice: 0,
  sellPrice: 0,
  isPrimaryHome: false,
};

const CLEARED_US_STOCKS_INPUTS: USStocksInputs = {
  holdingDuration: 'long_term',
  inputMode: 'buy_sell',
  buyValue: 0,
  sellValue: 0,
  directProfit: 0,
};

const CLEARED_US_CRYPTO_INPUTS: USCryptoInputs = {
  holdingDuration: 'long_term',
  buyPrice: 0,
  sellPrice: 0,
};

const TABS: {
  id: AssetTabId;
  label: string;
  icon: typeof Building2;
}[] = [
  { id: 'property', label: 'Property', icon: Building2 },
  { id: 'stocks', label: 'Stocks & MF', icon: TrendingUp },
  { id: 'crypto', label: 'Crypto', icon: Coins },
];

const IndiaFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 24 16"
    fill="none"
    aria-hidden="true"
    className={`${className} rounded-[2px] ring-1 ring-black/10 shrink-0`}
  >
    <rect width="24" height="5.33" fill="#FF9933" />
    <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
    <rect y="10.67" width="24" height="5.33" fill="#138808" />
    <circle cx="12" cy="8" r="2.1" stroke="#000080" strokeWidth="0.7" />
    <circle cx="12" cy="8" r="0.6" fill="#000080" />
  </svg>
);

const USAFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg
    viewBox="0 0 24 16"
    fill="none"
    aria-hidden="true"
    className={`${className} rounded-[2px] ring-1 ring-black/10 shrink-0`}
  >
    <rect width="24" height="16" fill="#FFFFFF" />
    <rect y="0" width="24" height="2.28" fill="#B22234" />
    <rect y="4.57" width="24" height="2.28" fill="#B22234" />
    <rect y="9.14" width="24" height="2.28" fill="#B22234" />
    <rect y="13.71" width="24" height="2.29" fill="#B22234" />
    <rect width="10.5" height="9.14" fill="#3C3B6E" />
    <circle cx="2.5" cy="2.3" r="0.55" fill="#FFFFFF" />
    <circle cx="5.25" cy="2.3" r="0.55" fill="#FFFFFF" />
    <circle cx="8" cy="2.3" r="0.55" fill="#FFFFFF" />
    <circle cx="3.85" cy="4.6" r="0.55" fill="#FFFFFF" />
    <circle cx="6.6" cy="4.6" r="0.55" fill="#FFFFFF" />
    <circle cx="2.5" cy="6.9" r="0.55" fill="#FFFFFF" />
    <circle cx="5.25" cy="6.9" r="0.55" fill="#FFFFFF" />
    <circle cx="8" cy="6.9" r="0.55" fill="#FFFFFF" />
  </svg>
);

export default function App() {
  const [country, setCountry] = useState<CountryCode>('IN');
  const [activeTab, setActiveTab] = useState<AssetTabId>('property');

  // India state (100% preserved)
  const [propertyInputs, setPropertyInputs] = useState<PropertyTaxInputs>(
    INITIAL_PROPERTY_INPUTS
  );
  const [stocksInputs, setStocksInputs] = useState<StocksTaxInputs>(
    INITIAL_STOCKS_INPUTS
  );
  const [cryptoInputs, setCryptoInputs] = useState<CryptoTaxInputs>(
    INITIAL_CRYPTO_INPUTS
  );
  const [includeCess, setIncludeCess] = useState<boolean>(false);

  // USA state
  const [usFilingStatus, setUsFilingStatus] = useState<USFilingStatus>('single');
  const [usAnnualIncome, setUsAnnualIncome] = useState<number>(85_000);
  const [incomeFocused, setIncomeFocused] = useState<boolean>(false);
  const [incomeDraft, setIncomeDraft] = useState<string>('85,000');

  const [usPropertyInputs, setUsPropertyInputs] = useState<USPropertyInputs>(
    INITIAL_US_PROPERTY_INPUTS
  );
  const [usStocksInputs, setUsStocksInputs] = useState<USStocksInputs>(
    INITIAL_US_STOCKS_INPUTS
  );
  const [usCryptoInputs, setUsCryptoInputs] = useState<USCryptoInputs>(
    INITIAL_US_CRYPTO_INPUTS
  );

  const [copied, setCopied] = useState<boolean>(false);

  const toastTimerRef = useRef<number | null>(null);
  const mobileSummaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!incomeFocused) {
      setIncomeDraft(
        usAnnualIncome > 0 ? formatUSGrouping(usAnnualIncome) : usAnnualIncome === 0 ? '0' : ''
      );
    }
  }, [usAnnualIncome, incomeFocused]);

  const syncCessEverywhere = (nextCess: boolean) => {
    setIncludeCess(nextCess);
    setPropertyInputs((prev) => ({ ...prev, includeCess: nextCess }));
    setStocksInputs((prev) => ({ ...prev, includeCess: nextCess }));
    setCryptoInputs((prev) => ({ ...prev, includeCess: nextCess }));
  };

  const handlePropertyChange: React.Dispatch<
    React.SetStateAction<PropertyTaxInputs>
  > = (updater) => {
    setPropertyInputs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next.includeCess !== prev.includeCess) {
        setIncludeCess(next.includeCess);
        setStocksInputs((s) => ({ ...s, includeCess: next.includeCess }));
        setCryptoInputs((c) => ({ ...c, includeCess: next.includeCess }));
      }
      return next;
    });
  };

  const handleStocksChange: React.Dispatch<
    React.SetStateAction<StocksTaxInputs>
  > = (updater) => {
    setStocksInputs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next.includeCess !== prev.includeCess) {
        setIncludeCess(next.includeCess);
        setPropertyInputs((p) => ({ ...p, includeCess: next.includeCess }));
        setCryptoInputs((c) => ({ ...c, includeCess: next.includeCess }));
      }
      return next;
    });
  };

  const handleCryptoChange: React.Dispatch<
    React.SetStateAction<CryptoTaxInputs>
  > = (updater) => {
    setCryptoInputs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (next.includeCess !== prev.includeCess) {
        setIncludeCess(next.includeCess);
        setPropertyInputs((p) => ({ ...p, includeCess: next.includeCess }));
        setStocksInputs((s) => ({ ...s, includeCess: next.includeCess }));
      }
      return next;
    });
  };

  const handleResetAll = () => {
    if (country === 'US') {
      setUsPropertyInputs(CLEARED_US_PROPERTY_INPUTS);
      setUsStocksInputs(CLEARED_US_STOCKS_INPUTS);
      setUsCryptoInputs(CLEARED_US_CRYPTO_INPUTS);
      return;
    }
    setIncludeCess(false);
    setPropertyInputs(CLEARED_PROPERTY_INPUTS);
    setStocksInputs(CLEARED_STOCKS_INPUTS);
    setCryptoInputs(CLEARED_CRYPTO_INPUTS);
  };

  const handleCopyBreakdown = async () => {
    let summaryText = '';

    if (country === 'US') {
      const propRes = calculateUSPropertyTax(
        usPropertyInputs,
        usFilingStatus,
        usAnnualIncome
      );
      const stocksRes = calculateUSStocksTax(
        usStocksInputs,
        usFilingStatus,
        usAnnualIncome
      );
      const cryptoRes = calculateUSCryptoTax(
        usCryptoInputs,
        usFilingStatus,
        usAnnualIncome
      );
      const combined = computeUSCombinedMetrics(
        usPropertyInputs,
        usStocksInputs,
        usCryptoInputs,
        usFilingStatus,
        usAnnualIncome
      );

      summaryText = [
        'CAPITAL GAINS TAX BREAKDOWN (USA FEDERAL)',
        '----------------------------------------',
        `• Filing Status: ${
          usFilingStatus === 'married_jointly' ? 'Married Filing Jointly' : 'Single'
        }`,
        `• Annual Taxable Income: ${formatUSD(usAnnualIncome)}`,
        '',
        '1. PROPERTY (REAL ESTATE)',
        `   • Type: ${
          usPropertyInputs.isPrimaryHome
            ? 'My Main Home (Lived in 2+ years)'
            : 'Investment / Rental Property'
        } | ${
          usPropertyInputs.holdingDuration === 'long_term'
            ? 'Owned over 1 year'
            : 'Owned 1 year or less'
        }`,
        `   • Buying Price: ${formatUSD(usPropertyInputs.buyPrice)} | Selling Price: ${formatUSD(
          usPropertyInputs.sellPrice
        )}`,
        `   • Total Profit: ${formatUSD(propRes.totalProfit)} | Tax-Free Home Exclusion: ${formatUSD(
          propRes.homeExclusionApplied
        )}`,
        `   • Taxable Profit: ${formatUSD(propRes.taxableProfit)}`,
        `   • Estimated Federal Tax: ${formatUSD(propRes.totalTax)}`,
        '',
        '2. STOCKS & ETFS',
        `   • Holding: ${
          usStocksInputs.holdingDuration === 'long_term'
            ? 'Kept over 1 year (Long-Term)'
            : 'Sold within 1 year (Short-Term)'
        }`,
        `   • Profit: ${formatUSD(stocksRes.totalProfit)} | 0% Bracket Free: ${formatUSD(
          stocksRes.taxFreeAmount
        )}`,
        `   • Estimated Federal Tax: ${formatUSD(stocksRes.totalTax)}`,
        '',
        '3. CRYPTO',
        `   • Holding: ${
          usCryptoInputs.holdingDuration === 'long_term'
            ? 'Kept over 1 year (Long-Term)'
            : 'Sold within 1 year (Short-Term)'
        }`,
        `   • Profit: ${formatUSD(cryptoRes.totalProfit)}`,
        `   • Estimated Federal Tax: ${formatUSD(cryptoRes.totalTax)}`,
        '',
        '----------------------------------------',
        'COMBINED SUMMARY (USA FEDERAL)',
        `• Total Profit ($): ${formatUSD(combined.totalCapitalGains)}`,
        `• Tax-Free Amount ($): ${formatUSD(combined.totalExemptedAmount)}`,
        `• Total Tax Saved (vs Ordinary Rate): ${formatUSD(combined.totalTaxSaved)}`,
        `• Total Federal Tax ($): ${formatUSD(combined.totalEstimatedTax)}`,
        `• Effective Tax Rate (%): ${combined.effectiveTaxRatePercent.toFixed(1)}%`,
        `• Money You Keep: ${formatUSD(combined.netTakeHomeProfit)}`,
      ].join('\n');
    } else {
      const propRes = calculatePropertyLTCG({ ...propertyInputs, includeCess });
      const stocksRes = calculateStocksTax({ ...stocksInputs, includeCess });
      const cryptoRes = calculateCryptoTax({ ...cryptoInputs, includeCess });
      const combined = computeCombinedMetrics(
        propertyInputs,
        stocksInputs,
        cryptoInputs,
        includeCess
      );

      summaryText = [
        'CAPITAL GAINS TAX BREAKDOWN (INDIA)',
        '----------------------------------------',
        '1. PROPERTY (REAL ESTATE)',
        `   • Purchase Window: ${
          propertyInputs.purchaseWindow === 'before_cutoff'
            ? `Before 23 July 2024 (FY ${propertyInputs.purchaseFY} CII: ${propRes.purchaseCII} -> FY ${propertyInputs.saleFY} CII: ${propRes.saleCII})`
            : 'On or After 23 July 2024 (No Indexation)'
        }`,
        `   • Purchase Price: ${formatINR(propertyInputs.purchasePrice)} | Sale Price: ${formatINR(
          propertyInputs.salePrice
        )}`,
        `   • Capital Gain: ${formatINR(combined.propertyGain)}`,
        `   • Optimal Regime: ${combined.propertyLabel}`,
        `   • Property Tax: ${formatINR(combined.optimalPropertyTax)}${
          combined.propertySavings > 0
            ? ` (Saves ${formatINR(combined.propertySavings)})`
            : ''
        }`,
        '',
        '2. STOCKS & MUTUAL FUNDS',
        `   • Category: ${stocksRes.classificationLabel} (${stocksRes.sectionCode})`,
        `   • Total Profit: ${formatINR(stocksRes.capitalGain)} | Exempt Amount: ${formatINR(
          stocksRes.exemptionApplied
        )}`,
        `   • Taxable Gain: ${formatINR(stocksRes.taxableGain)}`,
        `   • Stocks/MF Tax: ${formatINR(stocksRes.totalTax)}`,
        '',
        '3. CRYPTO / VDA (SECTION 115BBH)',
        `   • Buy Value: ${formatINR(cryptoInputs.buyPrice)} | Sell Value: ${formatINR(
          cryptoInputs.sellPrice
        )}`,
        `   • Net Profit: ${formatINR(cryptoRes.netGain)}`,
        `   • Crypto Tax (30%): ${formatINR(cryptoRes.totalTaxLiability)}`,
        `   • 1% TDS Info (Sec 194S): ${formatINR(combined.cryptoTDS)}`,
        '',
        '----------------------------------------',
        `COMBINED SUMMARY (4% Health & Ed. Cess: ${includeCess ? 'ON' : 'OFF'})`,
        `• Total Capital Gains: ${formatINR(combined.totalCapitalGains)}`,
        `• Total Exempted Amount: ${formatINR(combined.totalExemptedAmount)}`,
        `• Total Tax Saved: ${formatINR(combined.totalTaxSaved)}`,
        `• Total Estimated Tax Payable: ${formatINR(combined.totalEstimatedTax)}`,
        `• Net Take-Home Profit: ${formatINR(combined.netTakeHomeProfit)}`,
      ].join('\n');
    }

    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2500);
  };

  const inCombinedMetrics = computeCombinedMetrics(
    propertyInputs,
    stocksInputs,
    cryptoInputs,
    includeCess
  );
  const usCombinedMetrics = computeUSCombinedMetrics(
    usPropertyInputs,
    usStocksInputs,
    usCryptoInputs,
    usFilingStatus,
    usAnnualIncome
  );
  const stickyTotalDisplay =
    country === 'US'
      ? formatUSD(usCombinedMetrics.totalEstimatedTax)
      : formatINR(inCombinedMetrics.totalEstimatedTax);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] overflow-x-clip flex flex-col bg-[#F5F7FA] text-slate-900">
        {/* Modern FinTech Header & Segmented Tab Bar */}
        <header className="bg-white border-b border-slate-200/80 pt-[env(safe-area-inset-top)]">
          <div className="w-full sm:max-w-[720px] lg:max-w-[1160px] mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:pl-[max(2rem,env(safe-area-inset-left))] lg:pr-[max(2rem,env(safe-area-inset-right))] pt-4 sm:pt-5 pb-3.5 sm:pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-emerald-400 shadow-sm mt-0.5"
                >
                  {country === 'US' ? (
                    <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-950 text-balance leading-tight">
                    Capital Gains Tax Calculator
                  </h1>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    See how much tax you pay when you sell Property, Stocks, or Crypto.
                  </p>
                </div>
              </div>

              {/* Country Switcher Pill: Top-Right Inline on Desktop/Tablet, Stacked Below on Mobile */}
              <div
                role="group"
                aria-label="Select Country"
                className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/80 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]"
              >
                {(
                  [
                    { id: 'IN', label: 'India' },
                    { id: 'US', label: 'USA' },
                  ] as const
                ).map((item) => {
                  const isSelected = country === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setCountry(item.id)}
                      className={`relative min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        isSelected
                          ? 'text-slate-950'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="country-switcher-pill"
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-slate-900/5"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {item.id === 'IN' ? <IndiaFlagIcon /> : <USAFlagIcon />}
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* USA Compact Inputs Right Above the 3 Tabs */}
            {country === 'US' && (
              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 sm:p-3.5">
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-slate-600 mb-1.5">
                    Filing Status
                  </span>
                  <div
                    role="group"
                    aria-label="Filing Status"
                    className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70"
                  >
                    <button
                      type="button"
                      aria-pressed={usFilingStatus === 'single'}
                      onClick={() => setUsFilingStatus('single')}
                      className={`min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        usFilingStatus === 'single'
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Single
                    </button>
                    <button
                      type="button"
                      aria-pressed={usFilingStatus === 'married_jointly'}
                      onClick={() => setUsFilingStatus('married_jointly')}
                      className={`flex-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        usFilingStatus === 'married_jointly'
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Married Filing Jointly
                    </button>
                  </div>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="us-annual-income"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Annual Taxable Income ($)
                  </label>
                  <div className="relative flex items-center group">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 pr-2 border-r border-slate-200 text-sm font-semibold text-slate-500 select-none transition-colors group-focus-within:text-emerald-700 group-focus-within:border-emerald-200"
                    >
                      $
                    </span>
                    <input
                      id="us-annual-income"
                      type="text"
                      inputMode="decimal"
                      value={incomeDraft}
                      onFocus={() => {
                        setIncomeFocused(true);
                        setIncomeDraft(usAnnualIncome > 0 ? String(usAnnualIncome) : '');
                      }}
                      onBlur={() => {
                        setIncomeFocused(false);
                        const parsed = parseCurrencyInput(incomeDraft);
                        setUsAnnualIncome(parsed);
                        setIncomeDraft(parsed > 0 ? formatUSGrouping(parsed) : '0');
                      }}
                      onChange={(e) => {
                        const sanitized = e.target.value.replace(/[^0-9.]/g, '');
                        setIncomeDraft(sanitized);
                        setUsAnnualIncome(parseCurrencyInput(sanitized));
                      }}
                      placeholder="85,000"
                      className="w-full min-h-[44px] sm:min-h-[46px] rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-base sm:text-sm font-medium text-slate-900 font-mono tabular-nums placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Sleek Pill-Track Navigation Tabs (Single row on mobile, no wrapping) */}
            <nav aria-label="Asset Class Calculators" className="mt-3.5 sm:mt-4">
              <div
                role="tablist"
                aria-label="Tax Calculator Categories"
                className="inline-flex max-w-full items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-2xl bg-slate-100/90 border border-slate-200/70"
              >
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      id={`tab-${tab.id}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] sm:min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
                        isActive
                          ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-900/5'
                          : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-emerald-600' : 'text-slate-500'
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {country === 'US' && tab.id === 'stocks'
                          ? 'Stocks & ETFs'
                          : tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content: Mobile (<640), Tablet (max-w-720px), Laptop/Desktop (>=1024px: max-w-1160px, 62%/38% split) */}
        <main className="flex-1 w-full sm:max-w-[720px] lg:max-w-[1160px] mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:pl-[max(2rem,env(safe-area-inset-left))] lg:pr-[max(2rem,env(safe-area-inset-right))] py-4 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] gap-6 items-start">
            {/* Left 62%: Active Calculator Workspace */}
            <div className="min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${country}-${activeTab}`}
                  role="tabpanel"
                  id={`panel-${activeTab}`}
                  aria-labelledby={`tab-${activeTab}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  {country === 'IN' ? (
                    <>
                      {activeTab === 'property' && (
                        <PropertyCalculator
                          inputs={propertyInputs}
                          onChange={handlePropertyChange}
                          onReset={() =>
                            setPropertyInputs({ ...INITIAL_PROPERTY_INPUTS, includeCess })
                          }
                        />
                      )}
                      {activeTab === 'stocks' && (
                        <StocksCalculator
                          inputs={stocksInputs}
                          onChange={handleStocksChange}
                          onReset={() =>
                            setStocksInputs({ ...INITIAL_STOCKS_INPUTS, includeCess })
                          }
                        />
                      )}
                      {activeTab === 'crypto' && (
                        <CryptoCalculator
                          inputs={cryptoInputs}
                          onChange={handleCryptoChange}
                          onReset={() =>
                            setCryptoInputs({ ...INITIAL_CRYPTO_INPUTS, includeCess })
                          }
                        />
                      )}
                    </>
                  ) : (
                    <>
                      {activeTab === 'property' && (
                        <USPropertyCalculator
                          inputs={usPropertyInputs}
                          filingStatus={usFilingStatus}
                          annualIncome={usAnnualIncome}
                          onChange={setUsPropertyInputs}
                          onReset={() => setUsPropertyInputs(INITIAL_US_PROPERTY_INPUTS)}
                        />
                      )}
                      {activeTab === 'stocks' && (
                        <USStocksCalculator
                          inputs={usStocksInputs}
                          filingStatus={usFilingStatus}
                          annualIncome={usAnnualIncome}
                          onChange={setUsStocksInputs}
                          onReset={() => setUsStocksInputs(INITIAL_US_STOCKS_INPUTS)}
                        />
                      )}
                      {activeTab === 'crypto' && (
                        <USCryptoCalculator
                          inputs={usCryptoInputs}
                          filingStatus={usFilingStatus}
                          annualIncome={usAnnualIncome}
                          onChange={setUsCryptoInputs}
                          onReset={() => setUsCryptoInputs(INITIAL_US_CRYPTO_INPUTS)}
                        />
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right 38%: Combined Summary Sidebar (Sticky on >=1024px, Bottom Card below 1024px) */}
            <div
              ref={mobileSummaryRef}
              id="combined-summary-section"
              className="min-w-0 lg:sticky lg:top-6"
            >
              <CombinedSummaryCard
                country={country}
                propertyInputs={propertyInputs}
                stocksInputs={stocksInputs}
                cryptoInputs={cryptoInputs}
                includeCess={includeCess}
                onToggleCess={() => syncCessEverywhere(!includeCess)}
                usPropertyInputs={usPropertyInputs}
                usStocksInputs={usStocksInputs}
                usCryptoInputs={usCryptoInputs}
                usFilingStatus={usFilingStatus}
                usAnnualIncome={usAnnualIncome}
                onResetAll={handleResetAll}
                onCopyBreakdown={handleCopyBreakdown}
                copied={copied}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
              />
            </div>
          </div>

          {/* Educational FAQ Accordion Section */}
          <FaqAccordion country={country} />

          {/* Clean Financial Disclaimer */}
          <p className="mt-5 text-center text-xs text-slate-400">
            Disclaimer: For educational estimates only. Consult a tax professional before filing.
          </p>
        </main>

        {/* Mobile & Tablet Compact Sticky Bottom Bar (< 1024px) */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="sm:max-w-[720px] mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-500 leading-tight">
                Total Tax to Pay
              </div>
              <div className="text-base font-bold font-mono text-slate-950 tabular-nums truncate">
                {stickyTotalDisplay}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyBreakdown}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  mobileSummaryRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <span>View Details</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Toast Notification for Clipboard Copy */}
        {copied && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:right-6 lg:translate-x-0 z-40 inline-flex items-center gap-2 rounded-xl bg-slate-950 text-white px-4 py-2.5 text-sm font-medium shadow-xl border border-slate-800 whitespace-nowrap"
          >
            <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>Copied! Tax breakdown copied to clipboard.</span>
          </div>
        )}

        {/* Footer */}
        <footer className="border-t border-slate-200/80 bg-white mt-auto pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-[env(safe-area-inset-bottom)]">
          <div className="w-full sm:max-w-[720px] lg:max-w-[1160px] mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:pl-[max(2rem,env(safe-area-inset-left))] lg:pr-[max(2rem,env(safe-area-inset-right))] py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {country === 'US'
                ? 'Based on 2026 US Federal IRS capital gains and ordinary income tax brackets.'
                : 'Based on Indian Income Tax Act rules updated via Finance (No. 2) Act, 2024 (effective 23 July 2024).'}
            </span>
            <span>
              {country === 'US'
                ? 'For informational estimates only · State taxes and 3.8% NIIT excluded.'
                : 'For informational estimates only · Surcharge on high incomes excluded.'}
            </span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

