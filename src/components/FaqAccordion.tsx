import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'property-indexation-choice',
    question:
      'Selling a House: Should I pick the 12.5% rule or the 20% rule?',
    answer:
      'If you bought a house before 23 July 2024, you can pick whichever rule gives you a smaller tax bill. The 12.5% rule saves more when house prices jumped fast, while the 20% rule helps when prices grew slowly because it adjusts for rising prices over the years.',
  },
  {
    id: 'stocks-125k-exemption',
    question:
      'Stocks & Mutual Funds: How does the ₹1.25 Lakh free limit work?',
    answer:
      'If you keep your stocks for more than 1 year before selling, you pay zero tax on your first ₹1,25,000 of profit each year. You only pay 12.5% tax on the extra profit above ₹1,25,000.',
  },
  {
    id: 'crypto-flat-30',
    question: 'Crypto: Why is the tax always 30%?',
    answer:
      'In India, you have to pay a fixed 30% tax on any crypto profit, no matter how long you keep it. Also, if you lose money in crypto, you cannot use that loss to cut down tax on your other profits.',
  },
  {
    id: 'health-education-cess',
    question: 'What is the extra 4% Cess switch for?',
    answer:
      'Cess is a small extra 4% fee added to your tax bill to help pay for schools and hospitals in India. We keep it OFF at first so the main tax is easy to see, and you can turn it ON anytime for your full final bill.',
  },
];

const US_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'us-tax-rates-0-15-20',
    question:
      'Stocks & Crypto: How do the 0%, 15%, and 20% US tax rates work?',
    answer:
      'If you hold stocks or crypto for over 1 year, your tax rate is 0%, 15%, or 20% depending on your yearly income. Selling within 1 year taxes your profit at your regular income tax rate.',
  },
  {
    id: 'us-main-home-exclusion',
    question:
      'Selling a Home: How does the $250,000 / $500,000 tax-free rule work?',
    answer:
      'If you lived in your main home for at least 2 of the last 5 years, your first $250,000 of profit ($500,000 if married filing jointly) is completely tax-free. You only pay tax on profit above that limit.',
  },
  {
    id: 'us-crypto-vs-stocks',
    question: 'Crypto: Is crypto taxed differently than stocks in the US?',
    answer:
      'No, the IRS treats crypto just like stocks. Holding over 1 year unlocks the lower 0%–20% long-term rates instead of your regular income tax rate.',
  },
  {
    id: 'us-long-vs-short-savings',
    question: 'Holding Period: Why does waiting more than 1 year save money?',
    answer:
      'Profits from investments kept for 1 year or less are taxed as ordinary income, which can go up to 37%. Waiting just over 1 year cuts your federal tax rate significantly.',
  },
];

interface FaqAccordionProps {
  country?: 'IN' | 'US';
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ country = 'IN' }) => {
  const items = country === 'US' ? US_FAQ_ITEMS : FAQ_ITEMS;

  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'property-indexation-choice': true,
    'us-tax-rates-0-15-20': true,
  });

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-10 sm:mt-12 bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="px-5 sm:px-7 py-5 border-b border-slate-100">
        <h2
          id="faq-heading"
          className="text-lg sm:text-xl font-bold text-slate-900 text-balance"
        >
          Simple Guide: How Profit Tax Works
        </h2>
      </div>

      <div className="divide-y divide-slate-100">
        {items.map((item) => {
          const isOpen = Boolean(openIds[item.id]);
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-btn-${item.id}`;

          return (
            <div key={item.id}>
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                  className="w-full min-h-[52px] px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900"
                >
                  <span className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-slate-900' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="px-5 sm:px-7 pb-5 pt-0.5 text-sm text-slate-600 leading-relaxed max-w-3xl"
                >
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

