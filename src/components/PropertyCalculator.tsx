import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { CurrencyInput } from './CurrencyInput';
import { InfoTooltip } from './InfoTooltip';
import { ModernYearSelect } from './ModernYearSelect';
import {
  PURCHASE_FY_OPTIONS,
  SALE_FY_OPTIONS,
  PropertyTaxInputs,
  calculatePropertyLTCG,
} from '../data/taxRules';
import { formatINR } from '../utils/indianCurrency';

interface PropertyCalculatorProps {
  inputs: PropertyTaxInputs;
  onChange: React.Dispatch<React.SetStateAction<PropertyTaxInputs>>;
  onReset: () => void;
}

const PROPERTY_PRESETS = [
  { label: '₹25L → ₹60L', purchase: 25_00_000, sale: 60_00_000, purchaseFY: '2015-16' },
  { label: '₹40L → ₹95L', purchase: 40_00_000, sale: 95_00_000, purchaseFY: '2016-17' },
  { label: '₹75L → ₹1.4Cr', purchase: 75_00_000, sale: 1_40_00_000, purchaseFY: '2018-19' },
  { label: '₹1Cr → ₹2.5Cr', purchase: 1_00_00_000, sale: 2_50_00_000, purchaseFY: '2012-13' },
];

export const PropertyCalculator: React.FC<PropertyCalculatorProps> = ({
  inputs,
  onChange,
  onReset,
}) => {
  const result = calculatePropertyLTCG(inputs);
  const isBeforeCutoff = inputs.purchaseWindow === 'before_cutoff';

  const handleSaleFYChange = (newFy: string) => {
    const matched = SALE_FY_OPTIONS.find((item) => item.fy === newFy);
    onChange((prev) => ({
      ...prev,
      saleFY: newFy,
      saleCII: matched ? matched.defaultCII : 363,
    }));
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Clean Inputs Card */}
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Property Details
            </h2>
            <InfoTooltip
              label="Property tax rule info"
              content="If you owned the house for over 2 years, it counts as a long-term sale. Homes bought before 23 July 2024 let you pick whichever rule gives you a lower tax bill."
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

        <div className="space-y-6">
          {/* Purchase Date Toggle */}
          <div
            role="group"
            aria-label="Purchase Date"
            className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-100/80 border border-slate-200/80 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <button
              type="button"
              aria-pressed={isBeforeCutoff}
              onClick={() =>
                onChange((prev) => ({ ...prev, purchaseWindow: 'before_cutoff' }))
              }
              className={`relative min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                isBeforeCutoff
                  ? 'text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              {isBeforeCutoff && (
                <motion.span
                  layoutId="property-purchase-window-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full transition-all duration-200 ${
                    isBeforeCutoff
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                      : 'bg-slate-300'
                  }`}
                />
                <span>Bought before 23 July 2024</span>
              </span>
            </button>
            <button
              type="button"
              aria-pressed={!isBeforeCutoff}
              onClick={() =>
                onChange((prev) => ({ ...prev, purchaseWindow: 'on_or_after_cutoff' }))
              }
              className={`relative min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors duration-200 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                !isBeforeCutoff
                  ? 'text-slate-950'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              {!isBeforeCutoff && (
                <motion.span
                  layoutId="property-purchase-window-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-900/5"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-2">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full transition-all duration-200 ${
                    !isBeforeCutoff
                      ? 'bg-emerald-500 ring-4 ring-emerald-500/15'
                      : 'bg-slate-300'
                  }`}
                />
                <span>Bought on/after 23 July 2024</span>
              </span>
            </button>
          </div>

          {/* Quick-Fill Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {PROPERTY_PRESETS.map((preset) => {
              const isSelected =
                inputs.purchasePrice === preset.purchase && inputs.salePrice === preset.sale;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      purchasePrice: preset.purchase,
                      salePrice: preset.sale,
                      purchaseFY:
                        prev.purchaseWindow === 'before_cutoff'
                          ? preset.purchaseFY
                          : prev.purchaseFY,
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

          {/* Buying & Selling Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <CurrencyInput
              id="property-purchase-price"
              label="Buying Price"
              value={inputs.purchasePrice}
              onChange={(val) => onChange((prev) => ({ ...prev, purchasePrice: val }))}
              placeholder="25,00,000"
            />
            <CurrencyInput
              id="property-sale-price"
              label="Selling Price"
              value={inputs.salePrice}
              onChange={(val) => onChange((prev) => ({ ...prev, salePrice: val }))}
              placeholder="60,00,000"
            />
          </div>

          {/* Year Bought & Year Sold */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
            <div>
              <div className="flex items-center gap-1.5 mb-2 min-h-[20px]">
                <label
                  id="purchase-fy-label"
                  htmlFor="purchase-fy"
                  className="block text-sm font-medium text-slate-700"
                >
                  Year Bought
                </label>
                <InfoTooltip
                  label="How Year Bought affects tax"
                  content="Used to adjust your purchase price for inflation (Cost Inflation Index) so you pay less tax."
                />
              </div>
              <ModernYearSelect
                id="purchase-fy"
                labelId="purchase-fy-label"
                value={inputs.purchaseFY}
                options={PURCHASE_FY_OPTIONS}
                onChange={(fy) =>
                  onChange((prev) => ({ ...prev, purchaseFY: fy }))
                }
                disabled={!isBeforeCutoff}
                columns={2}
              />
            </div>

            <div>
              <div className="flex items-center mb-2 min-h-[20px]">
                <label
                  id="sale-fy-label"
                  htmlFor="sale-fy"
                  className="block text-sm font-medium text-slate-700"
                >
                  Year Sold
                </label>
              </div>
              <ModernYearSelect
                id="sale-fy"
                labelId="sale-fy-label"
                value={inputs.saleFY}
                options={SALE_FY_OPTIONS.map((opt) => opt.fy)}
                onChange={handleSaleFYChange}
                columns={1}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      {isBeforeCutoff ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          {/* Card 1: New Rule */}
          <div
            className={`min-w-0 rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition-all ${
              result.bestOption === 'A'
                ? 'border-emerald-500 bg-gradient-to-b from-emerald-50/40 via-white to-white ring-2 ring-emerald-500/15'
                : 'border-slate-200/80 bg-white'
            }`}
          >
            <div className="min-w-0">
              <div className="min-h-[28px] mb-2">
                {result.bestOption === 'A' && result.savings > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Best Choice — Save {formatINR(result.savings)}</span>
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-slate-900">
                New Rule: 12.5% Tax
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simple flat tax on your profit
              </p>

              <div className="py-4 my-4 border-y border-slate-100 min-w-0">
                <div className="text-xs text-slate-500">Tax to Pay</div>
                <div
                  className={`text-[clamp(1.25rem,3vw,1.875rem)] leading-tight font-bold font-mono tabular-nums mt-1 break-words ${
                    result.bestOption === 'A' ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {formatINR(result.optionA.totalTax)}
                </div>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Selling Price</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums text-right break-words">
                    {formatINR(inputs.salePrice)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Buying Price</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums text-right break-words">
                    {formatINR(result.optionA.costBasis)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <dt className="text-slate-700 font-medium">Total Profit</dt>
                  <dd
                    className={`font-mono font-semibold tabular-nums text-right break-words ${
                      result.optionA.gain < 0 ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {formatINR(result.optionA.gain)}
                  </dd>
                </div>
                {inputs.includeCess && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <dt className="text-slate-500">Extra 4% Cess</dt>
                    <dd className="font-mono text-slate-700 tabular-nums">
                      {formatINR(result.optionA.cess)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">Total Cash in Hand</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums text-right break-words">
                {formatINR(result.optionA.netProceeds)}
              </span>
            </div>
          </div>

          {/* Card 2: Old Rule */}
          <div
            className={`min-w-0 rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition-all ${
              result.bestOption === 'B'
                ? 'border-emerald-500 bg-gradient-to-b from-emerald-50/40 via-white to-white ring-2 ring-emerald-500/15'
                : 'border-slate-200/80 bg-white'
            }`}
          >
            <div className="min-w-0">
              <div className="min-h-[28px] mb-2">
                {result.bestOption === 'B' && result.savings > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Best Choice — Save {formatINR(result.savings)}</span>
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-slate-900">
                Old Rule: 20% Tax
              </h3>
              <div className="flex items-center gap-1 mt-0.5">
                <p className="text-xs text-slate-500">
                  Adjusted for inflation over time
                </p>
                <InfoTooltip
                  label="How inflation adjustment works"
                  content={`Because prices rise over the years, this rule increases your buying price from ${inputs.purchaseFY} to ${inputs.saleFY} so you pay 20% tax on a smaller profit.`}
                />
              </div>

              <div className="py-4 my-4 border-y border-slate-100 min-w-0">
                <div className="text-xs text-slate-500">Tax to Pay</div>
                <div
                  className={`text-[clamp(1.25rem,3vw,1.875rem)] leading-tight font-bold font-mono tabular-nums mt-1 break-words ${
                    result.bestOption === 'B' ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {formatINR(result.optionB.totalTax)}
                </div>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500">Selling Price</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums text-right break-words">
                    {formatINR(inputs.salePrice)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate-500 inline-flex items-center gap-1">
                    <span>Adjusted Buying Price</span>
                    <InfoTooltip
                      label="Adjusted buying price info"
                      content={`What your buying price equals in ${inputs.saleFY} after adjusting for inflation.`}
                    />
                  </dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums text-right break-words">
                    {formatINR(result.optionB.costBasis)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <dt className="text-slate-700 font-medium">Taxable Profit</dt>
                  <dd
                    className={`font-mono font-semibold tabular-nums text-right break-words ${
                      result.optionB.gain < 0 ? 'text-rose-600' : 'text-slate-900'
                    }`}
                  >
                    {formatINR(result.optionB.gain)}
                  </dd>
                </div>
                {inputs.includeCess && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <dt className="text-slate-500">Extra 4% Cess</dt>
                    <dd className="font-mono text-slate-700 tabular-nums">
                      {formatINR(result.optionB.cess)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">Total Cash in Hand</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums text-right break-words">
                {formatINR(result.optionB.netProceeds)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                New Rule: 12.5% Tax
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Price-rise adjustment does not apply to homes bought on or after 23 July 2024.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <span className="text-xs text-slate-500">Tax to Pay</span>
              <div className="text-[clamp(1.25rem,3vw,1.875rem)] leading-tight font-bold font-mono text-slate-900 tabular-nums break-words">
                {formatINR(result.optionA.totalTax)}
              </div>
            </div>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Selling Price</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums text-right break-words">
                {formatINR(inputs.salePrice)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-500">Buying Price</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums text-right break-words">
                {formatINR(result.optionA.costBasis)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <dt className="text-slate-700 font-medium">Total Profit</dt>
              <dd
                className={`font-mono font-semibold tabular-nums text-right break-words ${
                  result.optionA.gain < 0 ? 'text-rose-600' : 'text-slate-900'
                }`}
              >
                {formatINR(result.optionA.gain)}
              </dd>
            </div>
            {inputs.includeCess && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <dt className="text-slate-500">Extra 4% Cess</dt>
                <dd className="font-mono text-slate-700 tabular-nums">
                  {formatINR(result.optionA.cess)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <dt className="text-slate-700 font-medium">Total Cash in Hand</dt>
              <dd className="font-mono font-semibold text-emerald-700 tabular-nums text-right break-words">
                {formatINR(result.optionA.netProceeds)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
};
