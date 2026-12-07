import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  content: string;
  label?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  content,
  label = 'More info',
}) => {
  const [open, setOpen] = useState(false);
  const [offsetX, setOffsetX] = useState(0);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  useLayoutEffect(() => {
    if (!open || !tooltipRef.current) {
      setOffsetX(0);
      return;
    }

    const rect = tooltipRef.current.getBoundingClientRect();
    const margin = 12;
    let shift = 0;

    if (rect.left < margin) {
      shift = margin - rect.left;
    } else if (rect.right > window.innerWidth - margin) {
      shift = window.innerWidth - margin - rect.right;
    }

    if (shift !== 0) {
      setOffsetX((prev) => prev + shift);
    }
  }, [open]);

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
      if (e.key === 'Escape') setOpen(false);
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

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -m-3 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:text-slate-900 rounded-full cursor-pointer transition-colors"
      >
        <Info className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {open && (
        <span
          ref={tooltipRef}
          id={tooltipId}
          role="tooltip"
          style={{ transform: `translateX(calc(-50% + ${offsetX}px))` }}
          className="absolute bottom-full left-1/2 mb-2 z-50 w-60 sm:w-64 max-w-[calc(100vw-24px)] rounded-xl bg-slate-900 text-white text-xs leading-relaxed p-3 shadow-lg pointer-events-auto"
        >
          {content}
        </span>
      )}
    </span>
  );
};

