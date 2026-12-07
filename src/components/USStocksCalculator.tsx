import React from 'react';
import { RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { CurrencyInput } from './CurrencyInput';
import { InfoTooltip } from './InfoTooltip';
import {
  USFilingStatus,
  USStocksInputs,
  calculateUSStocksTax,
  getUSLongTermRateLabel,
  getUSShortTermMarginalLabel,
} from '../data/usTaxRules';
import { formatUSD } from '../utils/indianCurrency';

interface USStocksCalculatorProps {
  inputs: USStocksInputs;
  filingStatus: USFilingStatus;
  annualIncome: number;
  onChange: React.Dispatch<React.SetStateAction<USStocksInputs>>;
  onReset: () => void;
}

const US_STOCKS_PRESETS = [
  { label: '$10K → $35K', buy: 10_000, sell: 35_000 },
  { label: '$25K → $75K', buy: 25_000, sell: 75_000 },
  { label: '$50K → $150K', buy: 50_000, sell: 150_000 },
];

const US_DIRECT_PROFIT_PRESETS = [
  { label: '$10K', profit: 10_000 },
  { label: '$25K', profit: 25_000 },
  { label: '$50K', profit: 50_000 },
  { label: '$100K', profit: 100_000 },
];

export const USStocksCalculator: React.FC<USStocksCalculatorProps> = ({
  inputs,
  filingStatus,
  annualIncome,
  onChange,
  onReset,
}) => {
  const result = calculateUSStocksTax(inputs, filingStatus, annualIncome);
  const isLongTerm = inputs.holdingDuration === 'long_term';
  const currentRateLabel = isLongTerm
    ? getUSLongTermRateLabel(filingStatus, annualIncome)
    : getUSShortTermMarginalLabel(filingStatus, annualIncome);

  return (
    <div className="space-y-6 min-w-0">
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Stocks &amp; ETFs
            </h2>
            <InfoTooltip
              label="US Stock tax rules"
              content="Stocks and ETFs kept over 1 year pay 0%, 15%, or 20% federal tax (2026 brackets). Sold within 1 year, profits are taxed at your regular income bracket (10%–37%)."
            />
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        <p className="text-xs sm:text-sm text-emerald-700 font-medium mb-5">
          Holding over 1 year unlocks lower 0%, 15%, or 20% US tax rates.
        </p>

        <div className="space-y-6">
          {/* Holding Duration Toggle */}
          <div
            role="group"
            aria-label="Holding Period"
            className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/80 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <button
              type="button"
              aria-pressed={isLongTerm}
              onClick={() =>
                onChange((prev) => ({ ...prev, holdingDuration: 'long_term' }))
              }
              className={`relative min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                isLongTerm
                  ? 'text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              {isLongTerm && (
                <motion.span
                  layoutId="us-stocks-holding-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 transition-all duration-200 ${
                    isLongTerm
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                      : 'bg-slate-300'
                  }`}
                />
                <span>Kept over 1 year (Long-Term)</span>
              </span>
            </button>
            <button
              type="button"
              aria-pressed={!isLongTerm}
              onClick={() =>
                onChange((prev) => ({ ...prev, holdingDuration: 'short_term' }))
              }
              className={`relative min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                !isLongTerm
                  ? 'text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              {!isLongTerm && (
                <motion.span
                  layoutId="us-stocks-holding-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 transition-all duration-200 ${
                    !isLongTerm
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                      : 'bg-slate-300'
                  }`}
                />
                <span>Sold within 1 year (Short-Term)</span>
              </span>
            </button>
          </div>

          {/* Presets & Input Mode */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(inputs.inputMode === 'buy_sell'
                ? US_STOCKS_PRESETS
                : US_DIRECT_PROFIT_PRESETS
              ).map((preset) => {
                const isSelected =
                  'buy' in preset
                    ? inputs.buyValue === preset.buy && inputs.sellValue === preset.sell
                    : inputs.directProfit === preset.profit;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onChange((prev) =>
                        'buy' in preset
                          ? { ...prev, buyValue: preset.buy, sellValue: preset.sell }
                          : { ...prev, directProfit: preset.profit }
                      )
                    }
                    className={`min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50/80 text-slate-700 border-slate-200/80 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                onChange((prev) => ({
                  ...prev,
                  inputMode: prev.inputMode === 'buy_sell' ? 'direct_gain' : 'buy_sell',
                }))
              }
              className="min-h-[44px] px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            >
              {inputs.inputMode === 'buy_sell'
                ? 'Enter profit directly instead'
                : 'Enter buy & sell prices instead'}
            </button>
          </div>

          {inputs.inputMode === 'buy_sell' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <CurrencyInput
                id="us-stocks-buy-value"
                label="Buying Price ($)"
                currency="USD"
                value={inputs.buyValue}
                onChange={(val) => onChange((prev) => ({ ...prev, buyValue: val }))}
                placeholder="25,000"
              />
              <CurrencyInput
                id="us-stocks-sell-value"
                label="Selling Price ($)"
                currency="USD"
                value={inputs.sellValue}
                onChange={(val) => onChange((prev) => ({ ...prev, sellValue: val }))}
                placeholder="75,000"
              />
            </div>
          ) : (
            <CurrencyInput
              id="us-stocks-direct-profit"
              label="Total Profit ($)"
              currency="USD"
              value={inputs.directProfit}
              onChange={(val) => onChange((prev) => ({ ...prev, directProfit: val }))}
              placeholder="50,000"
            />
          )}
        </div>
      </section>

      {/* Results Card */}
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <span className="text-xs text-slate-500">Estimated Federal Tax</span>
            <div className="text-[clamp(1.5rem,3.5vw,2.125rem)] leading-tight font-bold font-mono text-slate-950 tabular-nums mt-0.5 break-words">
              {formatUSD(result.totalTax)}
            </div>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {isLongTerm
              ? `2026 Long-Term Rate (${currentRateLabel} bracket)`
              : `2026 Short-Term Rate (${currentRateLabel} bracket)`}
          </span>
        </div>

        <dl className="mt-5 space-y-3.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Total Profit</dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.totalProfit < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatUSD(result.totalProfit)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600 inline-flex items-center gap-1">
              <span>0% Bracket Free</span>
              <InfoTooltip
                label="0% federal bracket"
                content="Any long-term profit that fits below the 2026 0% income limit ($49,450 Single / $98,900 Married Filing Jointly) pays $0 tax."
              />
            </dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.taxFreeAmount > 0 ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {result.taxFreeAmount > 0 ? `-${formatUSD(result.taxFreeAmount)}` : '$0'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Taxable Profit</dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums text-right break-words">
              {formatUSD(result.taxableProfit)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
            <dt className="font-semibold text-slate-900">Estimated Federal Tax</dt>
            <dd className="font-mono font-bold text-slate-950 tabular-nums text-right break-words">
              {formatUSD(result.totalTax)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs pt-1">
            <dt className="text-slate-500">Money You Keep</dt>
            <dd className="font-mono font-semibold text-emerald-700 tabular-nums text-right break-words">
              {formatUSD(result.moneyYouKeep)}
            </dd>
          </div>
        </dl>

        {result.longTermComparisonTax !== null && result.potentialSavingsIfLongTerm > 0 && (
          <p className="mt-5 pt-4 border-t border-slate-100 text-xs sm:text-sm text-emerald-700 font-medium">
            Tip: Keeping these stocks over 1 year lowers your tax to{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatUSD(result.longTermComparisonTax)}
            </span>{' '}
            and saves you{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatUSD(result.potentialSavingsIfLongTerm)}
            </span>
            .
          </p>
        )}
      </section>
    </div>
  );
};

