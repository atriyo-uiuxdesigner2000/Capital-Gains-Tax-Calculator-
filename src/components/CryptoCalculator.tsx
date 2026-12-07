import React from 'react';
import { RotateCcw } from 'lucide-react';
import { CurrencyInput } from './CurrencyInput';
import { InfoTooltip } from './InfoTooltip';
import { CryptoTaxInputs, calculateCryptoTax } from '../data/taxRules';
import { formatINR } from '../utils/indianCurrency';

interface CryptoCalculatorProps {
  inputs: CryptoTaxInputs;
  onChange: React.Dispatch<React.SetStateAction<CryptoTaxInputs>>;
  onReset: () => void;
}

const CRYPTO_PRESETS = [
  { label: '₹1L → ₹3.5L', buy: 1_00_000, sell: 3_50_000 },
  { label: '₹5L → ₹12L', buy: 5_00_000, sell: 12_00_000 },
  { label: '₹2L → ₹1.5L (Loss)', buy: 2_00_000, sell: 1_50_000 },
];

export const CryptoCalculator: React.FC<CryptoCalculatorProps> = ({
  inputs,
  onChange,
  onReset,
}) => {
  const result = calculateCryptoTax(inputs);
  const informationalTDS = inputs.sellPrice > 0 ? inputs.sellPrice * 0.01 : 0;

  return (
    <div className="space-y-6 min-w-0">
      {/* Clean Inputs Card */}
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-1.5 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Crypto &amp; NFT Details
            </h2>
            <InfoTooltip
              label="Crypto tax rules"
              content="Under Section 115BBH, crypto and NFT profits are taxed at a flat 30%. Trading fees cannot be deducted, and crypto losses cannot lower tax on any other gains."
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

        <p className="text-xs sm:text-sm text-slate-500 mb-5">
          Crypto profit has a flat 30% tax with no free limit.
        </p>

        <div className="space-y-6">
          {/* Quick-Fill Presets */}
          <div className="flex flex-wrap gap-2">
            {CRYPTO_PRESETS.map((preset) => {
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <CurrencyInput
              id="crypto-buy-price"
              label="Buying Price"
              value={inputs.buyPrice}
              onChange={(val) => onChange((prev) => ({ ...prev, buyPrice: val }))}
              placeholder="1,00,000"
            />

            <CurrencyInput
              id="crypto-sell-price"
              label="Selling Price"
              value={inputs.sellPrice}
              onChange={(val) => onChange((prev) => ({ ...prev, sellPrice: val }))}
              placeholder="3,50,000"
            />
          </div>
        </div>
      </section>

      {/* Clean Results Card */}
      <section className="min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1">
              <span className="text-xs text-slate-500">30% Tax to Pay</span>
              <InfoTooltip
                label="1% TDS info"
                content={`Exchanges also deduct 1% TDS (${formatINR(
                  informationalTDS
                )} on your selling price) under Section 194S, which counts toward this tax bill.`}
              />
            </div>
            <div className="text-[clamp(1.5rem,3.5vw,2.125rem)] leading-tight font-bold font-mono text-slate-950 tabular-nums mt-0.5 break-words">
              {formatINR(result.totalTaxLiability)}
            </div>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Flat 30%{inputs.includeCess ? ' + 4% Cess' : ''}
          </span>
        </div>

        <dl className="mt-5 space-y-3.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Total Profit</dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.netGain < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatINR(result.netGain)}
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
            <dt className="font-semibold text-slate-900 inline-flex items-center gap-1">
              <span>30% Tax to Pay</span>
              <InfoTooltip
                label="1% TDS details"
                content={`Includes 0% free limit. Also note: 1% TDS (${formatINR(
                  informationalTDS
                )}) is cut by exchanges under Section 194S and credited at ITR filing.`}
              />
            </dt>
            <dd className="font-mono font-bold text-slate-950 tabular-nums text-right break-words">
              {formatINR(result.totalTaxLiability)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs pt-1">
            <dt className="text-slate-500">Money You Keep</dt>
            <dd
              className={`font-mono font-semibold tabular-nums text-right break-words ${
                result.netProfitAfterTax > 0
                  ? 'text-emerald-700'
                  : result.netProfitAfterTax < 0
                  ? 'text-rose-600'
                  : 'text-slate-900'
              }`}
            >
              {formatINR(result.netProfitAfterTax)}
            </dd>
          </div>
        </dl>

        {result.isLoss && (
          <p className="mt-5 pt-4 border-t border-slate-100 text-xs sm:text-sm text-amber-800">
            Crypto losses cannot lower taxes on other gains, though any 1% TDS (
            <span className="font-mono tabular-nums">{formatINR(informationalTDS)}</span>) cut by
            your exchange can be claimed back when filing your return.
          </p>
        )}
      </section>
    </div>
  );
};
