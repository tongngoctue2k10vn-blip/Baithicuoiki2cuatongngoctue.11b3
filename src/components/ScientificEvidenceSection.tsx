import React from 'react';
import { Trash2, ArrowUpRight } from 'lucide-react';
import {
  COMPARISON_TABLE_ROWS,
  FIVE_SCIENTIFIC_FACTS,
  HabitInputs,
  REFERENCE_PAPERS,
  SavedAssessment,
  formatBedtimeFromMinutes,
} from '../data/ecoHealthData';

interface ScientificEvidenceSectionProps {
  savedHistory: SavedAssessment[];
  onLoadSaved: (inputs: HabitInputs) => void;
  onDeleteSaved: (id: string) => void;
  onClearSaved: () => void;
}

export const ScientificEvidenceSection: React.FC<ScientificEvidenceSectionProps> = ({
  savedHistory,
  onLoadSaved,
  onDeleteSaved,
  onClearSaved,
}) => {
  return (
    <div className="space-y-16 mt-14">
      {/* Saved History Section (only rendered when user saves results) */}
      {savedHistory.length > 0 && (
        <section
          aria-labelledby="history-heading"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 id="history-heading" className="text-xl font-bold text-slate-900">
                Lịch sử kết quả đã lưu
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Theo dõi và so sánh các lần đánh giá hoặc kịch bản sống xanh khác nhau.
              </p>
            </div>
            <button
              type="button"
              onClick={onClearSaved}
              className="text-xs font-medium text-slate-500 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Xóa toàn bộ lịch sử
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {savedHistory.map((item) => {
              const scoreColor =
                item.level === 'low'
                  ? 'text-emerald-700'
                  : item.level === 'medium'
                  ? 'text-amber-700'
                  : 'text-red-700';

              return (
                <div
                  key={item.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                      <span>
                        {item.studentName ? item.studentName : 'Học sinh THPT'}
                        {item.className ? ` · Lớp ${item.className}` : ''}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className={`font-mono tabular-nums ${scoreColor}`}>
                        {item.totalScore}/100 ({item.levelLabel})
                      </span>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-500 mt-1">
                      {item.timestamp} · {item.inputs.sugaryDrinksPerWeek} ly/tuần ·{' '}
                      {item.inputs.plasticItemsPerDay} nhựa/ngày · ngủ{' '}
                      {formatBedtimeFromMinutes(item.inputs.bedtimeMinutes)} ·{' '}
                      {item.inputs.greenMinutesPerDay} phút xanh
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadSaved(item.inputs)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Nạp lại
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSaved(item.id)}
                      aria-label="Xóa kết quả đã lưu"
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section A: Bảng đối chiếu Khoa học Quốc tế & Thực trạng Học đường */}
      <section id="doi-chieu" aria-labelledby="comparison-heading" className="scroll-mt-24">
        <div className="max-w-2xl mb-6">
          <div className="text-xs font-medium text-emerald-700">
            Phân tích tổng hợp · Nhiệm vụ 2
          </div>
          <h2
            id="comparison-heading"
            className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance"
          >
            Đối chiếu kết luận khoa học quốc tế và thực trạng học đường
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            So sánh trực tiếp các bằng chứng y khoa từ 03 nghiên cứu quốc tế [1]–[3] với số
            liệu thực trạng tại các trường THPT đô thị Việt Nam [4].
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="py-3.5 px-5 text-xs font-semibold text-slate-700 w-48">
                    Tiêu chí đánh giá
                  </th>
                  <th className="py-3.5 px-5 text-xs font-semibold text-emerald-900">
                    Kết luận khoa học quốc tế [1], [2], [3]
                  </th>
                  <th className="py-3.5 px-5 text-xs font-semibold text-slate-800">
                    Thực trạng thực tế học đường [4]
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {COMPARISON_TABLE_ROWS.map((row) => (
                  <tr key={row.criterion} className="align-top hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-5 font-semibold text-slate-900">
                      {row.criterion}
                    </td>
                    <td className="py-4 px-5 text-slate-700 leading-relaxed">
                      {row.internationalConclusion}{' '}
                      <span className="font-mono text-xs font-semibold text-emerald-700">
                        {row.intlCitation}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-slate-700 leading-relaxed">
                      {row.schoolReality}{' '}
                      <span className="font-mono text-xs font-semibold text-amber-700">
                        {row.realityCitation}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section B: 05 Sự thật khoa học gây ấn tượng nhất */}
      <section id="su-that" aria-labelledby="facts-heading" className="scroll-mt-24">
        <div className="max-w-2xl mb-6">
          <div className="text-xs font-medium text-emerald-700">
            Dữ liệu cảnh báo cốt lõi · Trích dẫn [1]–[4]
          </div>
          <h2
            id="facts-heading"
            className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance"
          >
            05 sự thật khoa học về Sống Xanh & Sức khỏe học đường
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FIVE_SCIENTIFIC_FACTS.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">
                    0{item.id} · Nguồn {item.citationKey}
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                    {item.metricHighlight}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-3 leading-snug">
                  {item.title.replace(/^Sự thật \d+\s*·\s*/, '')}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{item.fact}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 text-xs text-slate-500">
                {item.sourceLabel}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section C: Danh mục 04 tài liệu khoa học trích dẫn */}
      <section id="tai-lieu" aria-labelledby="references-heading" className="scroll-mt-24">
        <div className="max-w-2xl mb-6">
          <div className="text-xs font-medium text-emerald-700">
            Cơ sở học thuật · Nhiệm vụ 1
          </div>
          <h2
            id="references-heading"
            className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance"
          >
            Tài liệu khoa học và báo cáo đối chiếu
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {REFERENCE_PAPERS.map((paper) => (
            <article key={paper.id} className="p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-emerald-800">{paper.id}</span>
                <span aria-hidden="true">·</span>
                <span>{paper.role}</span>
                <span aria-hidden="true">·</span>
                <span>{paper.authorsYear}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-2 leading-snug">
                {paper.title}
              </h3>
              <div className="text-xs text-slate-500 italic mt-1">{paper.publication}</div>
              <p className="text-sm text-slate-700 mt-2.5 leading-relaxed">
                <span className="font-semibold text-slate-900">Kết quả chính: </span>
                {paper.keyFinding}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
