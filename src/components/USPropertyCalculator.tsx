import React from 'react';
import { RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { CurrencyInput } from './CurrencyInput';
import { InfoTooltip } from './InfoTooltip';
import {
  USFilingStatus,
  USPropertyInputs,
  calculateUSPropertyTax,
  getUSLongTermRateLabel,
  getUSShortTermMarginalLabel,
} from '../data/usTaxRules';
import { formatUSD } from '../utils/indianCurrency';

interface USPropertyCalculatorProps {
  inputs: USPropertyInputs;
  filingStatus: USFilingStatus;
  annualIncome: number;
  onChange: React.Dispatch<React.SetStateAction<USPropertyInputs>>;
  onReset: () => void;
}

const US_PROPERTY_PRESETS = [
  { label: '$250K → $400K', buy: 250_000, sell: 400_000 },
  { label: '$350K → $650K', buy: 350_000, sell: 650_000 },
  { label: '$500K → $950K', buy: 500_000, sell: 950_000 },
];

export const USPropertyCalculator: React.FC<USPropertyCalculatorProps> = ({
  inputs,
  filingStatus,
  annualIncome,
  onChange,
  onReset,
}) => {
  const result = calculateUSPropertyTax(inputs, filingStatus, annualIncome);
  const isLongTerm = inputs.holdingDuration === 'long_term';
  const homeLimit = filingStatus === 'married_jointly' ? '$500,000' : '$250,000';
  const currentRateLabel = isLongTerm
    ? getUSLongTermRateLabel(filingStatus, annualIncome)
    : getUSShortTermMarginalLabel(filingStatus, annualIncome);

  return (
    <div className="space-y-6 min-w-0">
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Property Details
            </h2>
            <InfoTooltip
              label="US Property tax rules"
              content={`Your main home gets up to ${homeLimit} tax-free profit under IRS Section 121. Remaining profit is taxed at 2026 federal long-term (0%, 15%, 20%) or short-term income rates.`}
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

        <div className="space-y-5">
          {/* Toggle 1: Property Type */}
          <div
            role="group"
            aria-label="Property Type"
            className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/80 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <button
              type="button"
              aria-pressed={inputs.isPrimaryHome}
              onClick={() =>
                onChange((prev) => ({ ...prev, isPrimaryHome: true }))
              }
              className={`relative min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                inputs.isPrimaryHome
                  ? 'text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              {inputs.isPrimaryHome && (
                <motion.span
                  layoutId="us-property-type-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 transition-all duration-200 ${
                    inputs.isPrimaryHome
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                      : 'bg-slate-300'
                  }`}
                />
                <span>My Main Home (Lived in 2+ years)</span>
              </span>
            </button>
            <button
              type="button"
              aria-pressed={!inputs.isPrimaryHome}
              onClick={() =>
                onChange((prev) => ({ ...prev, isPrimaryHome: false }))
              }
              className={`relative min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                !inputs.isPrimaryHome
                  ? 'text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              {!inputs.isPrimaryHome && (
                <motion.span
                  layoutId="us-property-type-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 transition-all duration-200 ${
                    !inputs.isPrimaryHome
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                      : 'bg-slate-300'
                  }`}
                />
                <span>Investment / Rental Property</span>
              </span>
            </button>
          </div>

          {/* Toggle 2: Holding Period */}
          <div
            role="group"
            aria-label="Ownership Length"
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
                  layoutId="us-property-holding-pill"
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
                <span>Owned over 1 year</span>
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
                  layoutId="us-property-holding-pill"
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
                <span>Owned 1 year or less</span>
              </span>
            </button>
          </div>

          {inputs.isPrimaryHome && (
            <p className="text-xs sm:text-sm text-emerald-700 font-medium">
              Good news: The first {homeLimit} of profit on your main home is 100% tax-free.
            </p>
          )}

          {/* Quick-Fill Presets */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {US_PROPERTY_PRESETS.map((preset) => {
              const isSelected =
                inputs.buyPrice === preset.buy && inputs.sellPrice === preset.sell;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      buyPrice: preset.buy,
                      sellPrice: preset.sell,
                    }))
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

          {/* Buying & Selling Price ($) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <CurrencyInput
              id="us-property-buy-price"
              label="Buying Price ($)"
              currency="USD"
              value={inputs.buyPrice}
              onChange={(val) => onChange((prev) => ({ ...prev, buyPrice: val }))}
              placeholder="350,000"
            />
            <CurrencyInput
              id="us-property-sell-price"
              label="Selling Price ($)"
              currency="USD"
              value={inputs.sellPrice}
              onChange={(val) => onChange((prev) => ({ ...prev, sellPrice: val }))}
              placeholder="650,000"
            />
          </div>
        </div>
      </section>

      {/* Clean Breakdown Card */}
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
              <span>Tax-Free Home Exclusion</span>
              <InfoTooltip
                label="Section 121 home exclusion"
                content={`Under IRS Section 121, if this was your main home for at least 2 of the last 5 years, up to ${homeLimit} of profit is tax-free.`}
              />
            </dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.homeExclusionApplied > 0 ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {result.homeExclusionApplied > 0
                ? `-${formatUSD(result.homeExclusionApplied)}`
                : '$0'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600 inline-flex items-center gap-1">
              <span>Taxable Profit</span>
              {result.zeroBracketPortion > 0 && (
                <InfoTooltip
                  label="0% tax bracket slice"
                  content={`${formatUSD(
                    result.zeroBracketPortion
                  )} of your taxable profit fits inside the 0% federal bracket and owes $0 tax.`}
                />
              )}
            </dt>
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
            <dt className="text-slate-500">Total Cash in Hand</dt>
            <dd className="font-mono font-semibold text-emerald-700 tabular-nums text-right break-words">
              {formatUSD(result.moneyYouKeep)}
            </dd>
          </div>
        </dl>

        {result.longTermComparisonTax !== null && result.potentialSavingsIfLongTerm > 0 && (
          <p className="mt-5 pt-4 border-t border-slate-100 text-xs sm:text-sm text-emerald-700 font-medium">
            Tip: Owning this property over 1 year lowers your tax to{' '}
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

