export function formatINR(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  const rounded = showDecimals ? Math.round(amount * 100) / 100 : Math.round(amount);
  const isNegative = rounded < 0;
  const absVal = Math.abs(rounded);

  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: showDecimals && absVal % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(absVal);

  return isNegative ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatIndianGrouping(num: number): string {
  if (!Number.isFinite(num) || num === 0) return '';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(num);
}

export function toIndianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) {
    return '₹0';
  }

  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const prefix = isNegative ? '-' : '';

  if (abs >= 1_00_00_000) {
    const crores = abs / 1_00_00_000;
    const unit = crores === 1 ? 'Crore' : 'Crores';
    return `${prefix}${crores.toFixed(2)} ${unit}`;
  }

  if (abs >= 1_00_000) {
    const lakhs = abs / 1_00_000;
    const unit = lakhs === 1 ? 'Lakh' : 'Lakhs';
    return `${prefix}${lakhs.toFixed(2)} ${unit}`;
  }

  if (abs >= 1_000) {
    const thousands = abs / 1_000;
    return `${prefix}${thousands.toFixed(2)} Thousand`;
  }

  return `${prefix}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

export function parseCurrencyInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parts = cleaned.split('.');
  const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatUSD(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return '$0';
  }
  const rounded = showDecimals ? Math.round(amount * 100) / 100 : Math.round(amount);
  const isNegative = rounded < 0;
  const absVal = Math.abs(rounded);

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: showDecimals && absVal % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(absVal);

  return isNegative ? `-$${formatted}` : `$${formatted}`;
}

export function formatUSGrouping(num: number): string {
  if (!Number.isFinite(num) || num === 0) return '';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(num);
}

export function toUSWords(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) {
    return '$0';
  }

  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const prefix = isNegative ? '-' : '';

  if (abs >= 1_000_000_000) {
    return `${prefix}$${(abs / 1_000_000_000).toFixed(2)}B`;
  }

  if (abs >= 1_000_000) {
    return `${prefix}$${(abs / 1_000_000).toFixed(2)}M`;
  }

  if (abs >= 1_000) {
    return `${prefix}$${(abs / 1_000).toFixed(1)}K`;
  }

  return `${prefix}$${Math.round(abs).toLocaleString('en-US')}`;
}

