import React from 'react';
import { RotateCcw } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';
import { InfoTooltip } from './InfoTooltip';
import {
  EquityAssetCategory,
  StocksTaxInputs,
  calculateStocksTax,
} from '../data/taxRules';
import { formatINR } from '../utils/indianCurrency';

interface StocksCalculatorProps {
  inputs: StocksTaxInputs;
  onChange: React.Dispatch<React.SetStateAction<StocksTaxInputs>>;
  onReset: () => void;
}

const STOCKS_PRESETS = [
  { label: '₹2L → ₹5L', buy: 2_00_000, sell: 5_00_000 },
  { label: '₹5L → ₹12L', buy: 5_00_000, sell: 12_00_000 },
  { label: '₹10L → ₹25L', buy: 10_00_000, sell: 25_00_000 },
];

const DIRECT_PROFIT_PRESETS = [
  { label: '₹1.25L', profit: 1_25_000 },
  { label: '₹3L', profit: 3_00_000 },
  { label: '₹7L', profit: 7_00_000 },
  { label: '₹15L', profit: 15_00_000 },
];

const ASSET_CATEGORIES: { id: EquityAssetCategory; label: string }[] = [
  { id: 'listed_equity', label: 'Stocks / Equity MF' },
  { id: 'debt_mf', label: 'Debt Funds' },
  { id: 'gold_hybrid_mf', label: 'Gold / Global MF' },
];

const SLAB_RATES = [0, 5, 10, 15, 20, 30];

export const StocksCalculator: React.FC<StocksCalculatorProps> = ({
  inputs,
  onChange,
  onReset,
}) => {
  const result = calculateStocksTax(inputs);

  const showHoldingSelector = inputs.assetCategory !== 'debt_mf';
  const showExemptionInput =
    inputs.assetCategory === 'listed_equity' && inputs.holdingDuration === 'long_term';
  const showSlabSelector =
    inputs.assetCategory === 'debt_mf' ||
    (inputs.assetCategory === 'gold_hybrid_mf' && inputs.holdingDuration === 'short_term');

  const isEquity = inputs.assetCategory === 'listed_equity';

  return (
    <div className="space-y-6 min-w-0">
      {/* Clean Inputs Card */}
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Stocks &amp; Mutual Funds
            </h2>
            <InfoTooltip
              label="Stock tax sections"
              content="Equity gains over 1 year fall under Section 112A (12.5% above ₹1.25L). Gains within 1 year fall under Section 111A (flat 20%). Debt funds bought from April 2023 are taxed at your income slab."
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
          {/* Fund / Stock Type */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100/90 rounded-xl">
            {ASSET_CATEGORIES.map((cat) => {
              const active = inputs.assetCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, assetCategory: cat.id }))
                  }
                  className={`min-h-[44px] px-2.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Holding Period Toggle */}
          {showHoldingSelector ? (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 bg-slate-100/90 rounded-xl">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, holdingDuration: 'long_term' }))
                  }
                  className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    inputs.holdingDuration === 'long_term'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isEquity
                    ? 'Kept over 1 year (12.5%)'
                    : 'Kept over 2 years (12.5%)'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, holdingDuration: 'short_term' }))
                  }
                  className={`min-h-[44px] px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    inputs.holdingDuration === 'short_term'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isEquity
                    ? 'Sold within 1 year (20%)'
                    : 'Sold within 2 years (Slab)'}
                </button>
              </div>

              {isEquity && inputs.holdingDuration === 'long_term' && (
                <p className="mt-2.5 text-xs sm:text-sm text-emerald-700 font-medium">
                  Good news: Your first ₹1.25 Lakh profit each year is 100% tax-free.
                </p>
              )}
              {isEquity && inputs.holdingDuration === 'short_term' && (
                <p className="mt-2.5 text-xs sm:text-sm text-slate-500">
                  Short-term profits have a flat 20% tax with no tax-free limit.
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-slate-500">
              Debt funds bought from April 2023 are taxed at your normal income tax slab rate.
            </p>
          )}

          {/* Input Mode + Quick Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(inputs.inputMode === 'buy_sell' ? STOCKS_PRESETS : DIRECT_PROFIT_PRESETS).map(
                (preset) => {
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
                }
              )}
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

          {/* Value Inputs */}
          {inputs.inputMode === 'buy_sell' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <CurrencyInput
                id="stocks-buy-value"
                label="Buying Price"
                value={inputs.buyValue}
                onChange={(val) => onChange((prev) => ({ ...prev, buyValue: val }))}
                placeholder="5,00,000"
              />
              <CurrencyInput
                id="stocks-sell-value"
                label="Selling Price"
                value={inputs.sellValue}
                onChange={(val) => onChange((prev) => ({ ...prev, sellValue: val }))}
                placeholder="12,00,000"
              />
            </div>
          ) : (
            <CurrencyInput
              id="stocks-direct-profit"
              label="Total Profit"
              value={inputs.directProfit}
              onChange={(val) => onChange((prev) => ({ ...prev, directProfit: val }))}
              placeholder="7,00,000"
            />
          )}

          {/* Exemption or Slab Rate */}
          {showExemptionInput && (
            <div className="pt-2">
              <CurrencyInput
                id="ltcg-exemption"
                label="Tax-Free Limit Left"
                tooltip="Section 112A gives ₹1,25,000 tax-free profit per year on stocks or equity funds kept over 1 year."
                value={inputs.ltcgExemptionAvailable}
                max={125000}
                onChange={(val) =>
                  onChange((prev) => ({ ...prev, ltcgExemptionAvailable: val }))
                }
                placeholder="1,25,000"
              />
            </div>
          )}

          {showSlabSelector && (
            <div className="pt-2">
              <span className="block text-sm font-medium text-slate-700 mb-2">
                Your Income Tax Slab
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SLAB_RATES.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onChange((prev) => ({ ...prev, slabRate: rate }))}
                    className={`min-h-[44px] px-2 py-2 text-xs font-mono font-semibold rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      inputs.slabRate === rate
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Clean Results Card */}
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <span className="text-xs text-slate-500">Tax to Pay</span>
            <div className="text-[clamp(1.5rem,3.5vw,2.125rem)] leading-tight font-bold font-mono text-slate-950 tabular-nums mt-0.5 break-words">
              {formatINR(result.totalTax)}
            </div>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Rate: {result.taxRatePercent}%
            {inputs.includeCess ? ' + 4% Cess' : ''}
          </span>
        </div>

        <dl className="mt-5 space-y-3.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Total Profit</dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.capitalGain < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatINR(result.capitalGain)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600 inline-flex items-center gap-1">
              <span>Tax-Free Limit</span>
              <InfoTooltip
                label="Tax-free limit info"
                content="Under Section 112A, up to ₹1,25,000 of profit per financial year is tax-free when selling stocks or equity mutual funds kept over 1 year."
              />
            </dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.exemptionApplied > 0 ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {result.exemptionApplied > 0
                ? `-${formatINR(result.exemptionApplied)}`
                : '₹0'}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Taxable Profit</dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums text-right break-words">
              {formatINR(result.taxableGain)}
            </dd>
          </div>

          {inputs.includeCess && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <dt className="text-slate-500">Includes 4% Cess</dt>
              <dd className="font-mono text-slate-700 tabular-nums">
                {formatINR(result.cess)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
            <dt className="font-semibold text-slate-900">Tax to Pay</dt>
            <dd className="font-mono font-bold text-slate-950 tabular-nums text-right break-words">
              {formatINR(result.totalTax)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs pt-1">
            <dt className="text-slate-500">Money You Keep</dt>
            <dd className="font-mono font-semibold text-emerald-700 tabular-nums text-right break-words">
              {formatINR(result.netProfit)}
            </dd>
          </div>
        </dl>

        {result.ltcgComparisonTax !== null && result.potentialSavingsIfLongTerm > 0 && (
          <p className="mt-5 pt-4 border-t border-slate-100 text-xs sm:text-sm text-emerald-700 font-medium">
            Tip: Keeping these stocks past 1 year lowers your tax to{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatINR(result.ltcgComparisonTax)}
            </span>{' '}
            and saves you{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatINR(result.potentialSavingsIfLongTerm)}
            </span>
            .
          </p>
        )}
      </section>
    </div>
  );
};
