import React from 'react';

interface TopBarProps {
  onStartClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onStartClick }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F8FAF9]/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
        >
          EcoHealth Check
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#danh-gia"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Đánh giá
          </a>
          <a
            href="#doi-chieu"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Đối chiếu
          </a>
          <a
            href="#su-that"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            5 Sự thật
          </a>
          <a
            href="#tai-lieu"
            className="hover:text-emerald-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tài liệu
          </a>
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartClick}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 cursor-pointer"
          >
            Đánh giá ngay
          </button>
        </div>
      </div>
    </header>
  );
};
