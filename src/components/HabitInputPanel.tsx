import React from 'react';
import { Minus, Plus, RotateCcw, CheckCircle2 } from 'lucide-react';
import {
  HabitInputs,
  PRESET_SCENARIOS,
  estimateSleepHours,
  formatBedtimeFromMinutes,
  parseTimeInputToMinutesAfter20,
} from '../data/ecoHealthData';

interface HabitInputPanelProps {
  inputs: HabitInputs;
  studentName: string;
  classNameText: string;
  onChangeInputs: (next: HabitInputs) => void;
  onChangeStudentName: (val: string) => void;
  onChangeClassName: (val: string) => void;
  onEvaluate: () => void;
  onReset: () => void;
}

export const HabitInputPanel: React.FC<HabitInputPanelProps> = ({
  inputs,
  studentName,
  classNameText,
  onChangeInputs,
  onChangeStudentName,
  onChangeClassName,
  onEvaluate,
  onReset,
}) => {
  const bedtimeFormatted = formatBedtimeFromMinutes(inputs.bedtimeMinutes);
  const sleepHours = estimateSleepHours(inputs.bedtimeMinutes);

  const updateField = <K extends keyof HabitInputs>(key: K, value: HabitInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const isPresetActive = (preset: HabitInputs) =>
    preset.sugaryDrinksPerWeek === inputs.sugaryDrinksPerWeek &&
    preset.plasticItemsPerDay === inputs.plasticItemsPerDay &&
    preset.bedtimeMinutes === inputs.bedtimeMinutes &&
    preset.greenMinutesPerDay === inputs.greenMinutesPerDay;

  return (
    <section
      aria-labelledby="input-panel-heading"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <h2
              id="input-panel-heading"
              className="text-xl font-bold text-slate-900 tracking-tight"
            >
              Chỉ số thói quen hàng ngày
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Điều chỉnh 4 chỉ số sinh hoạt để mô phỏng mức độ rủi ro sức khỏe và môi trường.
            </p>
          </div>
        </div>

        {/* Preset Scenario Buttons */}
        <div className="mt-5">
          <div className="text-xs font-medium text-slate-500 mb-2">
            Chọn nhanh kịch bản mẫu
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PRESET_SCENARIOS.map((preset) => {
              const active = isPresetActive(preset.inputs);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeInputs(preset.inputs)}
                  className={`text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    active
                      ? 'bg-emerald-50/80 border-emerald-600 text-emerald-950'
                      : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="text-xs font-semibold whitespace-nowrap truncate">
                    {preset.label}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {preset.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Habit Controls */}
        <div className="mt-6 space-y-6">
          {/* 1. Đồ uống có đường */}
          <div className="pb-5 border-b border-slate-100">
            <div className="flex items-start justify-between gap-4 mb-2.5">
              <div>
                <label
                  htmlFor="sugary-drinks-range"
                  className="block text-sm font-semibold text-slate-900"
                >
                  1. Số ly trà sữa / nước ngọt mỗi tuần
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ngưỡng an toàn: ≤ 2 ly/tuần · Nghiên cứu [3], [4]
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Giảm số ly đồ uống có đường"
                  onClick={() =>
                    updateField('sugaryDrinksPerWeek', Math.max(0, inputs.sugaryDrinksPerWeek - 1))
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[74px] text-center font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {inputs.sugaryDrinksPerWeek} ly/tuần
                </span>
                <button
                  type="button"
                  aria-label="Tăng số ly đồ uống có đường"
                  onClick={() =>
                    updateField('sugaryDrinksPerWeek', Math.min(14, inputs.sugaryDrinksPerWeek + 1))
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <input
              id="sugary-drinks-range"
              type="range"
              min={0}
              max={14}
              step={1}
              value={inputs.sugaryDrinksPerWeek}
              onChange={(e) => updateField('sugaryDrinksPerWeek', Number(e.target.value))}
              className="w-full eco-range"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1.5">
              <span>0 ly</span>
              <span className="text-emerald-700 font-medium">2 ly (Chuẩn)</span>
              <span>7 ly</span>
              <span>14 ly</span>
            </div>
          </div>

          {/* 2. Nhựa dùng một lần */}
          <div className="pb-5 border-b border-slate-100">
            <div className="flex items-start justify-between gap-4 mb-2.5">
              <div>
                <label
                  htmlFor="plastic-items-range"
                  className="block text-sm font-semibold text-slate-900"
                >
                  2. Số chai / ly nhựa dùng một lần mỗi ngày
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ngưỡng an toàn: ≤ 0.5 sp/ngày · Nghiên cứu [2], [4]
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Giảm số sản phẩm nhựa dùng một lần"
                  onClick={() =>
                    updateField(
                      'plasticItemsPerDay',
                      Math.max(0, Math.round((inputs.plasticItemsPerDay - 0.5) * 10) / 10)
                    )
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[74px] text-center font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {inputs.plasticItemsPerDay} sp/ngày
                </span>
                <button
                  type="button"
                  aria-label="Tăng số sản phẩm nhựa dùng một lần"
                  onClick={() =>
                    updateField(
                      'plasticItemsPerDay',
                      Math.min(6, Math.round((inputs.plasticItemsPerDay + 0.5) * 10) / 10)
                    )
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <input
              id="plastic-items-range"
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={inputs.plasticItemsPerDay}
              onChange={(e) => updateField('plasticItemsPerDay', Number(e.target.value))}
              className="w-full eco-range"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1.5">
              <span>0 sp</span>
              <span className="text-emerald-700 font-medium">0.5 sp (Chuẩn)</span>
              <span>2 sp (TB THPT)</span>
              <span>6 sp</span>
            </div>
          </div>

          {/* 3. Giờ đi ngủ trung bình */}
          <div className="pb-5 border-b border-slate-100">
            <div className="flex items-start justify-between gap-4 mb-2.5">
              <div>
                <label
                  htmlFor="bedtime-range"
                  className="block text-sm font-semibold text-slate-900"
                >
                  3. Giờ đi ngủ trung bình
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Khuyến nghị: ≤ 22:30 để ngủ đủ ~8 tiếng · Nguồn [1], [3], [4]
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="time"
                  aria-label="Chọn giờ đi ngủ chính xác"
                  value={bedtimeFormatted}
                  onChange={(e) => {
                    const parsed = parseTimeInputToMinutesAfter20(e.target.value);
                    if (parsed !== null) {
                      updateField('bedtimeMinutes', parsed);
                    }
                  }}
                  className="px-2.5 py-1.5 text-sm font-mono font-semibold tabular-nums text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                />
              </div>
            </div>
            <input
              id="bedtime-range"
              type="range"
              min={0}
              max={360}
              step={15}
              value={inputs.bedtimeMinutes}
              onChange={(e) => updateField('bedtimeMinutes', Number(e.target.value))}
              className="w-full eco-range"
            />
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1.5">
              <span>20:00</span>
              <span className="text-emerald-700 font-medium">22:30 (Đủ 8h)</span>
              <span>23:30</span>
              <span>02:00</span>
            </div>
            <div className="mt-2 text-xs text-slate-600 font-mono tabular-nums">
              Ước tính thời lượng ngủ (dậy 06:30):{' '}
              <span
                className={`font-semibold ${
                  sleepHours >= 8 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {sleepHours} giờ/đêm
              </span>
            </div>
          </div>

          {/* 4. Thời gian tiếp xúc không gian xanh */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-2.5">
              <div>
                <label
                  htmlFor="green-minutes-range"
                  className="block text-sm font-semibold text-slate-900"
                >
                  4. Thời gian tiếp xúc không gian xanh mỗi ngày
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Khuyến nghị: ≥ 30 phút/ngày ngoài trời, cây xanh · Nghiên cứu [1]
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Giảm thời gian tiếp xúc không gian xanh"
                  onClick={() =>
                    updateField('greenMinutesPerDay', Math.max(0, inputs.greenMinutesPerDay - 5))
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[82px] text-center font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {inputs.greenMinutesPerDay} phút
                </span>
                <button
                  type="button"
                  aria-label="Tăng thời gian tiếp xúc không gian xanh"
                  onClick={() =>
                    updateField('greenMinutesPerDay', Math.min(90, inputs.greenMinutesPerDay + 5))
                  }
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <input
              id="green-minutes-range"
              type="range"
              min={0}
              max={90}
              step={5}
              value={inputs.greenMinutesPerDay}
              onChange={(e) => updateField('greenMinutesPerDay', Number(e.target.value))}
              className="w-full eco-range"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1.5">
              <span>0 phút</span>
              <span className="text-emerald-700 font-medium">30 phút (Chuẩn)</span>
              <span>60 phút</span>
              <span>90 phút</span>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Student Details + Action Buttons */}
      <div className="mt-7 pt-5 border-t border-slate-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="student-name" className="block text-xs font-medium text-slate-600 mb-1">
              Họ và tên (tùy chọn cho bản cam kết)
            </label>
            <input
              id="student-name"
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            />
          </div>
          <div>
            <label htmlFor="student-class" className="block text-xs font-medium text-slate-600 mb-1">
              Lớp (tùy chọn)
            </label>
            <input
              id="student-class"
              type="text"
              value={classNameText}
              onChange={(e) => onChangeClassName(e.target.value)}
              placeholder="Ví dụ: 11A1"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onEvaluate}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Đánh giá ngay
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 active:scale-[0.99] rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <RotateCcw className="w-4 h-4" />
            Làm lại đánh giá
          </button>
        </div>
      </div>
    </section>
  );
};
