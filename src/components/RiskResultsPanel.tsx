import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ShieldCheck,
} from 'lucide-react';
import {
  AssessmentResult,
  FIVE_SCIENTIFIC_FACTS,
  RiskLevel,
} from '../data/ecoHealthData';

interface RiskResultsPanelProps {
  result: AssessmentResult;
  factIndex: number;
  onChangeFactIndex: (nextIndex: number) => void;
  onSaveResult: () => void;
  onCopyPledge: () => void;
  justSaved: boolean;
  justCopied: boolean;
  evaluationCount: number;
}

const LEVEL_STYLES: Record<
  RiskLevel,
  {
    textClass: string;
    bgClass: string;
    borderClass: string;
    barColor: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  low: {
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50/80',
    borderClass: 'border-emerald-200',
    barColor: '#059669',
    Icon: ShieldCheck,
  },
  medium: {
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50/80',
    borderClass: 'border-amber-200',
    barColor: '#D97706',
    Icon: AlertTriangle,
  },
  high: {
    textClass: 'text-red-800',
    bgClass: 'bg-red-50/80',
    borderClass: 'border-red-200',
    barColor: '#DC2626',
    Icon: AlertOctagon,
  },
};

export const RiskResultsPanel: React.FC<RiskResultsPanelProps> = ({
  result,
  factIndex,
  onChangeFactIndex,
  onSaveResult,
  onCopyPledge,
  justSaved,
  justCopied,
  evaluationCount,
}) => {
  const [chartTab, setChartTab] = useState<'columns' | 'thresholds'>('columns');
  const style = LEVEL_STYLES[result.level];
  const LevelIcon = style.Icon;
  const activeFact = FIVE_SCIENTIFIC_FACTS[factIndex % FIVE_SCIENTIFIC_FACTS.length];

  // Sort recommendations so exceeded habits appear first
  const sortedBreakdowns = [...result.breakdowns].sort((a, b) => {
    if (a.isExceedingRisk !== b.isExceedingRisk) {
      return a.isExceedingRisk ? -1 : 1;
    }
    return b.riskPoints - a.riskPoints;
  });

  const handlePrevFact = () => {
    onChangeFactIndex(
      (factIndex - 1 + FIVE_SCIENTIFIC_FACTS.length) % FIVE_SCIENTIFIC_FACTS.length
    );
  };

  const handleNextFact = () => {
    onChangeFactIndex((factIndex + 1) % FIVE_SCIENTIFIC_FACTS.length);
  };

  return (
    <div className="space-y-6">
      {/* 1. Risk Score & Dynamic Progress Bar */}
      <section
        aria-labelledby="risk-score-heading"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Kết quả đánh giá tổng hợp · Lần #{evaluationCount}
            </div>
            <h2
              id="risk-score-heading"
              className="text-xl font-bold text-slate-900 mt-1"
            >
              Chỉ số Rủi ro Sức khỏe & Môi trường
            </h2>
          </div>

          <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className={`text-4xl font-bold tracking-tight ${style.textClass}`}>
              {result.totalScore}
            </span>
            <span className="text-sm font-medium text-slate-400">/ 100 điểm</span>
          </div>
        </div>

        {/* Status Banner (Explicit Icon + Text, not hue-only) */}
        <div
          className={`mt-4 p-4 rounded-xl border ${style.bgClass} ${style.borderClass} flex items-start gap-3`}
        >
          <LevelIcon className={`w-5 h-5 mt-0.5 shrink-0 ${style.textClass}`} />
          <div>
            <div className={`text-sm font-bold ${style.textClass}`}>
              {result.levelLabel}
            </div>
            <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
              {result.levelSubtitle}
            </p>
          </div>
        </div>

        {/* Dynamic Color-Transition Progress Bar (Green -> Yellow -> Red) */}
        <div className="mt-5">
          <div className="relative h-3.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/70">
            {/* Background semantic zone guide */}
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${Math.max(4, result.totalScore)}%`,
                background:
                  result.totalScore <= 33
                    ? 'linear-gradient(90deg, #10B981 0%, #059669 100%)'
                    : result.totalScore <= 66
                    ? 'linear-gradient(90deg, #10B981 0%, #F59E0B 100%)'
                    : 'linear-gradient(90deg, #10B981 0%, #F59E0B 50%, #DC2626 100%)',
              }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] font-mono tabular-nums text-slate-500 mt-2">
            <span>0 · An toàn</span>
            <span>34 · Cảnh báo</span>
            <span>67 · Nguy cơ cao</span>
            <span>100</span>
          </div>
        </div>

        {/* Quick Impact Strip */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-3 text-center sm:text-left">
          <div>
            <div className="text-xs text-slate-500">Thời lượng ngủ</div>
            <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 mt-0.5">
              {result.estimatedSleepHours} giờ/đêm
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Nhựa dùng / tuần</div>
            <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 mt-0.5">
              {result.weeklyPlasticEstimate} sp/tuần
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Ước tính / năm</div>
            <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 mt-0.5">
              {result.yearlyPlasticEstimate} sp/năm
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mini Bar Chart Comparing Habits vs Scientific Thresholds */}
      <section
        aria-labelledby="chart-heading"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 id="chart-heading" className="text-base font-bold text-slate-900">
              Biểu đồ đối chiếu ngưỡng khoa học
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              So sánh từng thói quen cá nhân với mức khuyến nghị [1]–[4]
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chế độ xem biểu đồ"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={chartTab === 'columns'}
              onClick={() => setChartTab('columns')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartTab === 'columns'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cột rủi ro (0–25)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={chartTab === 'thresholds'}
              onClick={() => setChartTab('thresholds')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartTab === 'thresholds'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chỉ số thực tế
            </button>
          </div>
        </div>

        {chartTab === 'columns' ? (
          <div>
            {/* Mini Vertical Column Chart (0-25 risk scale per domain) */}
            <div className="relative pt-4 pb-2">
              {/* Horizontal threshold line at 6/25 (24% height from bottom = safe threshold limit) */}
              <div className="relative h-44 flex items-end justify-around gap-3 sm:gap-5 px-2 border-b border-slate-200">
                {/* Grid lines */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-[24%] border-t border-dashed border-emerald-600/60 pointer-events-none z-10"
                >
                  <span className="absolute right-0 -top-4 text-[10px] font-mono text-emerald-700 bg-white/90 px-1">
                    Ngưỡng an toàn (≤6đ)
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-[56%] border-t border-dotted border-slate-200 pointer-events-none"
                />

                {result.breakdowns.map((item) => {
                  const heightPercent = Math.max(6, Math.round((item.riskPoints / 25) * 100));
                  const barFill =
                    item.riskPoints <= 6
                      ? 'bg-emerald-600'
                      : item.riskPoints <= 15
                      ? 'bg-amber-500'
                      : 'bg-red-600';

                  return (
                    <div
                      key={item.id}
                      className="flex-1 flex flex-col items-center justify-end h-full max-w-[96px]"
                    >
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-800 mb-1.5">
                        {item.riskPoints}/25
                      </span>
                      <div className="w-full max-w-[44px] h-[132px] bg-slate-100 rounded-t-lg flex items-end overflow-hidden">
                        <div
                          className={`w-full rounded-t-lg transition-all duration-300 ease-out ${barFill}`}
                          style={{ height: `${heightPercent}%` }}
                          title={`${item.label}: ${item.riskPoints}/25 điểm rủi ro`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-4 gap-2 pt-2.5 text-center">
                {result.breakdowns.map((item) => (
                  <div key={item.id} className="px-1">
                    <div className="text-xs font-medium text-slate-800 leading-tight">
                      {item.shortLabel}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-0.5">
                      {item.userValueDisplay}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {result.breakdowns.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-slate-900">
                    {item.label}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      item.isExceedingRisk ? 'text-amber-800' : 'text-emerald-800'
                    }`}
                  >
                    {item.isExceedingRisk ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>{item.statusText}</span>
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-slate-500 block font-sans">Của bạn</span>
                    <span className="font-semibold text-slate-900">
                      {item.userValueDisplay}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-sans">Chuẩn khoa học</span>
                    <span className="font-semibold text-emerald-700">
                      {item.recommendedDisplay}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-sans">TB THPT [4]</span>
                    <span className="text-slate-600">{item.schoolAvgDisplay}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Fact of the Day ("Sự thật khoa học") */}
      <section
        aria-labelledby="fact-card-heading"
        className="bg-emerald-50/60 border border-emerald-200/90 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-medium text-emerald-900/80">
            Sự thật khoa học {activeFact.id} / {FIVE_SCIENTIFIC_FACTS.length} · Nguồn{' '}
            {activeFact.citationKey} ·{' '}
            <span className="font-mono font-semibold text-emerald-800">
              {activeFact.metricHighlight}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handlePrevFact}
              aria-label="Xem sự thật khoa học trước"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100/70 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextFact}
              aria-label="Xem sự thật khoa học tiếp theo"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100/70 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h3
          id="fact-card-heading"
          className="text-base font-bold text-slate-900 mt-3 leading-snug"
        >
          {activeFact.title}
        </h3>
        <p className="text-sm text-slate-700 mt-2 leading-relaxed">{activeFact.fact}</p>
        <div className="mt-3 text-xs text-slate-500">
          Trích dẫn: {activeFact.sourceLabel}
        </div>
      </section>

      {/* 4. Personalized Action Plan & Pledge Copy / Save */}
      <section
        aria-labelledby="recommendations-heading"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7"
      >
        <h3 id="recommendations-heading" className="text-base font-bold text-slate-900">
          Giải pháp cá nhân hóa dành cho bạn
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Tự động sắp xếp theo mức độ ưu tiên cần điều chỉnh từ các chỉ số đã nhập.
        </p>

        <div className="mt-4 divide-y divide-slate-100">
          {sortedBreakdowns.map((item) => (
            <div key={item.id} className="py-3.5 first:pt-1 last:pb-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {item.recommendationTitle}
                </span>
                <span
                  className={`text-xs font-mono font-medium tabular-nums shrink-0 ${
                    item.isExceedingRisk ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {item.isExceedingRisk ? 'Ưu tiên cải thiện' : 'Đạt chuẩn'} · {item.citationId}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {item.recommendationDetail}
              </p>
            </div>
          ))}
        </div>

        {/* Save & Copy Pledge Buttons */}
        <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onCopyPledge}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.99] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {justCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {justCopied ? 'Đã sao chép cam kết Sống Xanh' : 'Sao chép cam kết Sống Xanh'}
          </button>

          <button
            type="button"
            onClick={onSaveResult}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 active:scale-[0.99] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            {justSaved ? <Check className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
            {justSaved ? 'Đã lưu kết quả' : 'Lưu kết quả'}
          </button>
        </div>
      </section>
    </div>
  );
};
