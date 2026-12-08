import React from 'react';

interface NavbarProps {
  bagCount: number;
  badgeBumpKey: number;
  onJumpToTime: (seconds: number) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  bagCount,
  badgeBumpKey,
  onJumpToTime,
  onJumpToSection,
  onOpenCart,
}) => {
  return (
    <header>
      <nav aria-label="التنقل الرئيسي" className="lume-nav">
        {/* Wordmark */}
        <a
          href="#story"
          onClick={(e) => {
            e.preventDefault();
            onJumpToTime(0);
          }}
          className="font-ruqaa text-[color:var(--ink)] text-[max(19px,calc(var(--u)*21))] leading-none whitespace-nowrap shrink-0 hover:opacity-75 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)] rounded-sm px-1"
          aria-label="لومي - العودة إلى البداية"
        >
          لومي
        </a>

        {/* Hairline vertical divider */}
        <span className="lume-nav-divider hidden md:block" aria-hidden="true" />

        {/* Navigation links (hidden on narrow mobile screens <= 820px to match design spec) */}
        <div className="hidden md:flex items-center gap-[max(18px,calc(var(--u)*26))]">
          <button
            type="button"
            onClick={() => onJumpToTime(1.5)}
            className="text-[color:var(--ink)] font-normal hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            الزهرة
          </button>
          <button
            type="button"
            onClick={() => onJumpToTime(6.6)}
            className="text-[color:var(--ink)] font-normal hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            البشرة
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('shop')}
            className="text-[color:var(--ink)] font-normal hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            العبير
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('collection')}
            className="text-[color:var(--ink)] font-normal hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            المجموعة
          </button>
        </div>

        {/* Actions: Bag Icon + Shop Pill */}
        <div className="flex items-center gap-[max(12px,calc(var(--u)*16))] shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`حقيبة التسوق، تحتوي على ${bagCount} منتجات`}
            className="relative w-7 h-7 flex items-center justify-center text-[color:var(--ink)] hover:opacity-75 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)] rounded-full"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5.5 8.5h13l-1 12h-11z" />
              <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
            </svg>
            {bagCount > 0 && (
              <span
                key={badgeBumpKey}
                className="badge-bump absolute -top-1 -left-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[color:var(--gold)] text-white text-[10px] font-medium leading-[16px] text-center tabular-nums"
              >
                {bagCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onJumpToSection('collection')}
            className="h-[max(30px,calc(var(--u)*31))] px-[max(14px,calc(var(--u)*16))] rounded-full bg-[color:var(--ink)] hover:bg-[color:var(--btn-hover)] text-white text-[max(12px,calc(var(--u)*12.5))] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--gold)] focus-visible:ring-offset-2"
          >
            تسوّقي الآن
          </button>
        </div>
      </nav>
    </header>
  );
};
