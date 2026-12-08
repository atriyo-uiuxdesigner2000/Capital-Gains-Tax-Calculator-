import React, { useEffect, useId, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ModernYearSelectProps {
  id: string;
  labelId?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  columns?: 1 | 2;
}

export const ModernYearSelect: React.FC<ModernYearSelectProps> = ({
  id,
  labelId,
  value,
  options,
  onChange,
  disabled = false,
  columns = 1,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  useEffect(() => {
    if (open && selectedRef.current) {
      selectedRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const currentIdx = options.indexOf(value);
      const nextIdx =
        e.key === 'ArrowDown'
          ? Math.min(options.length - 1, currentIdx + 1)
          : Math.max(0, currentIdx - 1);
      if (options[nextIdx]) {
        onChange(options[nextIdx]);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        id={id}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full min-h-[48px] rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-base sm:text-sm font-medium transition-all ${
          disabled
            ? 'border-slate-200/80 bg-slate-100/70 text-slate-400 cursor-not-allowed'
            : open
            ? 'border-emerald-600 bg-white text-slate-950 ring-4 ring-emerald-500/10 cursor-pointer'
            : 'border-slate-200 bg-slate-50/60 text-slate-900 hover:border-slate-300 hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:border-emerald-600 focus-visible:ring-4 focus-visible:ring-emerald-500/10'
        }`}
      >
        <span className="inline-flex items-center gap-2.5 min-w-0">
          <Calendar
            className={`w-4 h-4 shrink-0 transition-colors ${
              disabled
                ? 'text-slate-300'
                : open
                ? 'text-emerald-600'
                : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span className="font-mono tabular-nums truncate">{value}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            disabled
              ? 'text-slate-300'
              : open
              ? 'rotate-180 text-emerald-600'
              : 'text-slate-400'
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && !disabled && (
          <motion.div
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-2 shadow-[0_20px_40px_-12px_rgba(15,23,42,0.16),0_4px_12px_-2px_rgba(15,23,42,0.06)] max-h-64 overflow-y-auto overscroll-contain"
          >
            <div
              className={
                columns === 2
                  ? 'grid grid-cols-2 gap-1'
                  : 'flex flex-col gap-1'
              }
            >
              {options.map((opt) => {
                const isSelected = opt === value;
                return (
                  <button
                    key={opt}
                    ref={isSelected ? selectedRef : null}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                    }}
                    className={`min-h-[42px] w-full px-3 py-2 rounded-xl text-sm font-mono tabular-nums flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-800 font-semibold ring-1 ring-emerald-500/20'
                        : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-950'
                    }`}
                  >
                    <span>{opt}</span>
                    {isSelected && (
                      <Check
                        className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
