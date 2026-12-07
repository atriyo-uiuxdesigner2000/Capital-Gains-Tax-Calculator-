import React from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import {
  CryptoTaxInputs,
  PropertyTaxInputs,
  StocksTaxInputs,
  calculateCryptoTax,
  calculatePropertyLTCG,
  calculateStocksTax,
} from '../data/taxRules';
import {
  USCryptoInputs,
  USFilingStatus,
  USPropertyInputs,
  USStocksInputs,
  computeUSCombinedMetrics,
} from '../data/usTaxRules';
import { formatINR, formatUSD } from '../utils/indianCurrency';
import { InfoTooltip } from './InfoTooltip';

export type AssetTabId = 'property' | 'stocks' | 'crypto';

interface CombinedSummaryCardProps {
  country?: 'IN' | 'US';
  propertyInputs: PropertyTaxInputs;
  stocksInputs: StocksTaxInputs;
  cryptoInputs: CryptoTaxInputs;
  includeCess: boolean;
  onToggleCess: () => void;
  usPropertyInputs?: USPropertyInputs;
  usStocksInputs?: USStocksInputs;
  usCryptoInputs?: USCryptoInputs;
  usFilingStatus?: USFilingStatus;
  usAnnualIncome?: number;
  onResetAll: () => void;
  onCopyBreakdown: () => void;
  copied: boolean;
  activeTab: AssetTabId;
  onSelectTab: (tab: AssetTabId) => void;
}

export interface CombinedMetrics {
  totalCapitalGains: number;
  totalExemptedAmount: number;
  totalEstimatedTax: number;
  totalTaxSaved: number;
  netTakeHomeProfit: number;
  optimalPropertyTax: number;
  propertyLabel: string;
  propertyGain: number;
  propertySavings: number;
  stocksGain: number;
  stocksExemption: number;
  stocksTax: number;
  cryptoGain: number;
  cryptoTax: number;
  cryptoTDS: number;
}

export function computeCombinedMetrics(
  propertyInputs: PropertyTaxInputs,
  stocksInputs: StocksTaxInputs,
  cryptoInputs: CryptoTaxInputs,
  includeCess: boolean
): CombinedMetrics {
  const propertyResult = calculatePropertyLTCG({ ...propertyInputs, includeCess });
  const stocksResult = calculateStocksTax({ ...stocksInputs, includeCess });
  const cryptoResult = calculateCryptoTax({ ...cryptoInputs, includeCess });

  const isBeforeCutoff = propertyInputs.purchaseWindow === 'before_cutoff';
  const optimalIsB = isBeforeCutoff && propertyResult.bestOption === 'B';
  const optimalPropertyTax = optimalIsB
    ? propertyResult.optionB.totalTax
    : propertyResult.optionA.totalTax;

  const propertyLabel = !isBeforeCutoff
    ? '12.5% New Rule'
    : optimalIsB
    ? '20% Indexed'
    : '12.5% New Rule';

  const propertyGain = propertyResult.optionA.gain;
  const propertyIndexationShield =
    optimalIsB && propertyGain > 0
      ? Math.min(
          propertyGain,
          Math.max(0, propertyResult.optionB.costBasis - propertyResult.optionA.costBasis)
        )
      : 0;

  const totalCapitalGains =
    propertyGain + stocksResult.capitalGain + cryptoResult.netGain;
  const totalExemptedAmount = stocksResult.exemptionApplied + propertyIndexationShield;
  const totalEstimatedTax =
    optimalPropertyTax + stocksResult.totalTax + cryptoResult.totalTaxLiability;

  const cessMultiplier = includeCess ? 1.04 : 1;
  const stocksExemptionTaxSaved =
    stocksResult.exemptionApplied * (stocksResult.taxRatePercent / 100) * cessMultiplier;
  const totalTaxSaved = propertyResult.savings + stocksExemptionTaxSaved;
  const netTakeHomeProfit = totalCapitalGains - totalEstimatedTax;

  return {
    totalCapitalGains,
    totalExemptedAmount,
    totalEstimatedTax,
    totalTaxSaved,
    netTakeHomeProfit,
    optimalPropertyTax,
    propertyLabel,
    propertyGain,
    propertySavings: propertyResult.savings,
    stocksGain: stocksResult.capitalGain,
    stocksExemption: stocksResult.exemptionApplied,
    stocksTax: stocksResult.totalTax,
    cryptoGain: cryptoResult.netGain,
    cryptoTax: cryptoResult.totalTaxLiability,
    cryptoTDS: cryptoInputs.sellPrice > 0 ? cryptoInputs.sellPrice * 0.01 : 0,
  };
}

export const CombinedSummaryCard: React.FC<CombinedSummaryCardProps> = ({
  country = 'IN',
  propertyInputs,
  stocksInputs,
  cryptoInputs,
  includeCess,
  onToggleCess,
  usPropertyInputs,
  usStocksInputs,
  usCryptoInputs,
  usFilingStatus = 'single',
  usAnnualIncome = 85_000,
  onResetAll,
  onCopyBreakdown,
  copied,
  activeTab,
  onSelectTab,
}) => {
  const isUS = country === 'US';
  const formatAmount = isUS ? formatUSD : formatINR;

  const inMetrics = computeCombinedMetrics(
    propertyInputs,
    stocksInputs,
    cryptoInputs,
    includeCess
  );

  const usMetrics =
    isUS && usPropertyInputs && usStocksInputs && usCryptoInputs
      ? computeUSCombinedMetrics(
          usPropertyInputs,
          usStocksInputs,
          usCryptoInputs,
          usFilingStatus,
          usAnnualIncome
        )
      : null;

  const display = usMetrics
    ? {
        totalCapitalGains: usMetrics.totalCapitalGains,
        totalExemptedAmount: usMetrics.totalExemptedAmount,
        totalEstimatedTax: usMetrics.totalEstimatedTax,
        effectiveTaxRatePercent: usMetrics.effectiveTaxRatePercent,
        totalTaxSaved: usMetrics.totalTaxSaved,
        netTakeHomeProfit: usMetrics.netTakeHomeProfit,
        propertyTax: usMetrics.propertyTax,
        propertyLabel: usMetrics.propertyLabel,
        stocksTax: usMetrics.stocksTax,
        cryptoTax: usMetrics.cryptoTax,
      }
    : {
        totalCapitalGains: inMetrics.totalCapitalGains,
        totalExemptedAmount: inMetrics.totalExemptedAmount,
        totalEstimatedTax: inMetrics.totalEstimatedTax,
        effectiveTaxRatePercent:
          inMetrics.totalCapitalGains > 0
            ? (inMetrics.totalEstimatedTax / inMetrics.totalCapitalGains) * 100
            : 0,
        totalTaxSaved: inMetrics.totalTaxSaved,
        netTakeHomeProfit: inMetrics.netTakeHomeProfit,
        propertyTax: inMetrics.optimalPropertyTax,
        propertyLabel: inMetrics.propertyLabel,
        stocksTax: inMetrics.stocksTax,
        cryptoTax: inMetrics.cryptoTax,
      };

  const positiveTakeHome = Math.max(0, display.netTakeHomeProfit);
  const barDenominator = positiveTakeHome + display.totalEstimatedTax;
  const takeHomePercent =
    barDenominator > 0 ? (positiveTakeHome / barDenominator) * 100 : 100;
  const taxPercent =
    barDenominator > 0 ? (display.totalEstimatedTax / barDenominator) * 100 : 0;

  return (
    <aside
      aria-label="Combined Tax Summary"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      {/* Clean Dark Top Hero */}
      <div className="bg-slate-950 text-white p-5 sm:p-6">
        <span className="text-xs font-medium text-slate-400">
          {isUS ? 'Total Federal Tax' : 'Total Tax to Pay'}
        </span>
        <div className="text-[clamp(1.5rem,3vw,2rem)] leading-tight font-bold font-mono text-white tabular-nums mt-1 break-words">
          {formatAmount(display.totalEstimatedTax)}
        </div>

        {display.totalTaxSaved > 0 && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/25 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {isUS
                ? `Saved ${formatAmount(display.totalTaxSaved)} vs. Short-Term`
                : `You Saved ${formatAmount(display.totalTaxSaved)}`}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Clean Summary Rows */}
        <dl className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600 min-w-0">Total Profit</dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                display.totalCapitalGains < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatAmount(display.totalCapitalGains)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600 min-w-0">Tax-Free Amount</dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                display.totalExemptedAmount > 0 ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {formatAmount(display.totalExemptedAmount)}
            </dd>
          </div>

          {isUS && (
            <div className="flex items-center justify-between gap-2 text-xs pt-2.5 border-t border-slate-100">
              <dt className="text-slate-600 min-w-0">Effective Tax Rate</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums text-right">
                {display.effectiveTaxRatePercent.toFixed(1)}%
              </dd>
            </div>
          )}
        </dl>

        {/* Minimal Asset Split */}
        <div className="pt-4 border-t border-slate-100 space-y-1">
          <button
            type="button"
            onClick={() => onSelectTab('property')}
            className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
              activeTab === 'property' ? 'bg-slate-100 text-slate-950' : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <span className="font-medium">Property · {display.propertyLabel}</span>
            <span className="font-mono font-semibold tabular-nums">
              {formatAmount(display.propertyTax)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('stocks')}
            className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
              activeTab === 'stocks' ? 'bg-slate-100 text-slate-950' : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <span className="font-medium">
              {isUS ? 'Stocks & ETFs' : 'Stocks & MF'}
            </span>
            <span className="font-mono font-semibold tabular-nums">
              {formatAmount(display.stocksTax)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('crypto')}
            className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
              activeTab === 'crypto' ? 'bg-slate-100 text-slate-950' : 'hover:bg-slate-50 text-slate-700'
            }`}
          >
            <span className="font-medium">Crypto</span>
            <span className="font-mono font-semibold tabular-nums">
              {formatAmount(display.cryptoTax)}
            </span>
          </button>
        </div>

        {/* Horizontal Stacked Bar: Net Profit After Tax vs Total Tax */}
        <div className="pt-4 border-t border-slate-100">
          <div
            className="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex gap-0.5 p-0.5"
            role="img"
            aria-label={`Net profit after tax ${takeHomePercent.toFixed(
              1
            )}% and Total Tax ${taxPercent.toFixed(1)}%`}
          >
            {takeHomePercent > 0 && (
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${takeHomePercent}%` }}
              />
            )}
            {taxPercent > 0 && (
              <div
                className="h-full rounded-full bg-slate-900 transition-all duration-300"
                style={{ width: `${taxPercent}%` }}
              />
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="text-emerald-700 font-medium tabular-nums">
              Net Profit After Tax: {formatAmount(display.netTakeHomeProfit)}
            </span>
            <span className="text-slate-600 font-medium tabular-nums">
              Tax: {taxPercent.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Indian 4% Health & Education Cess Toggle (Hidden in USA mode) */}
        {!isUS && (
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 min-w-0">
              <span className="text-xs sm:text-sm font-medium text-slate-700">
                Add 4% Health &amp; Education Cess
              </span>
              <InfoTooltip
                label="What is 4% Cess?"
                content="An extra 4% fee added on top of your income tax when filing your return in India."
              />
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={includeCess}
              aria-label="Add 4% Health and Education Cess"
              onClick={onToggleCess}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-end shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 rounded-lg"
            >
              <span
                className={`relative inline-flex h-6 w-11 rounded-full border-2 border-transparent transition-colors ${
                  includeCess ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    includeCess ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </div>
        )}

        {/* Utility Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5">
          <button
            type="button"
            onClick={onCopyBreakdown}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Copy Tax Breakdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-700 text-sm font-semibold hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Reset All</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

