import React, { useState, useEffect } from 'react';
import {
  formatIndianGrouping,
  formatUSGrouping,
  parseCurrencyInput,
  toIndianWords,
  toUSWords,
} from '../utils/indianCurrency';
import { InfoTooltip } from './InfoTooltip';

interface CurrencyInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  tooltip?: string;
  max?: number;
  currency?: 'INR' | 'USD';
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = '0',
  tooltip,
  max,
  currency = 'INR',
}) => {
  const isUSD = currency === 'USD';
  const formatGrouping = isUSD ? formatUSGrouping : formatIndianGrouping;
  const toWords = isUSD ? toUSWords : toIndianWords;
  const symbol = isUSD ? '$' : '₹';

  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState<string>(value > 0 ? formatGrouping(value) : '');

  useEffect(() => {
    if (!isFocused) {
      setDraft(value > 0 ? formatGrouping(value) : value === 0 ? '0' : '');
    }
  }, [value, isFocused, currency]);

  const handleFocus = () => {
    setIsFocused(true);
    setDraft(value > 0 ? String(value) : '');
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = parseCurrencyInput(draft);
    const clamped = max !== undefined ? Math.min(parsed, max) : parsed;
    if (clamped !== value) {
      onChange(clamped);
    }
    setDraft(clamped > 0 ? formatGrouping(clamped) : '0');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const sanitized = raw.replace(/[^0-9.]/g, '');
    setDraft(sanitized);
    const parsed = parseCurrencyInput(sanitized);
    const clamped = max !== undefined ? Math.min(parsed, max) : parsed;
    onChange(clamped);
  };

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="inline-flex items-center gap-1.5">
          <label htmlFor={id} className="block text-sm font-medium text-slate-700">
            {label}
          </label>
          {tooltip && <InfoTooltip content={tooltip} label={`${label} info`} />}
        </div>
        <span className="text-xs font-medium text-emerald-700 tabular-nums">
          {value > 0 ? toWords(value) : `${symbol}0`}
        </span>
      </div>
      <div className="relative flex items-center group">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 pr-2.5 border-r border-slate-200 text-sm font-semibold text-slate-500 select-none transition-colors group-focus-within:text-emerald-700 group-focus-within:border-emerald-200"
        >
          {symbol}
        </span>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={draft}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          placeholder={placeholder}
          className="w-full min-h-[48px] rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-3.5 py-2.5 text-base font-medium text-slate-900 font-mono tabular-nums placeholder:text-slate-400 transition-all hover:border-slate-300 hover:bg-white focus:bg-white focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
        />
      </div>
    </div>
  );
};

