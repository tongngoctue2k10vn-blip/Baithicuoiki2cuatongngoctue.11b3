import { useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { HabitInputPanel } from './components/HabitInputPanel';
import { RiskResultsPanel } from './components/RiskResultsPanel';
import { ScientificEvidenceSection } from './components/ScientificEvidenceSection';
import {
  DEFAULT_INPUTS,
  FIVE_SCIENTIFIC_FACTS,
  HabitInputs,
  SavedAssessment,
  evaluateEcoHealth,
  formatBedtimeFromMinutes,
} from './data/ecoHealthData';

const STORAGE_KEY = 'ecohealth_saved_assessments_v1';

export default function App() {
  const [inputs, setInputs] = useState<HabitInputs>(DEFAULT_INPUTS);
  const [studentName, setStudentName] = useState('');
  const [classNameText, setClassNameText] = useState('');
  const [factIndex, setFactIndex] = useState(0);
  const [evaluationCount, setEvaluationCount] = useState(1);
  const [justSaved, setJustSaved] = useState(false);
  const [justCopied, setJustCopied] = useState(false);
  const [bgLoadError, setBgLoadError] = useState(false);

  const [savedHistory, setSavedHistory] = useState<SavedAssessment[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const resultsRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedHistory));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [savedHistory]);

  const result = useMemo(() => evaluateEcoHealth(inputs), [inputs]);

  const handleEvaluate = () => {
    setEvaluationCount((c) => c + 1);
    // Cycle to another scientific fact on each evaluation
    setFactIndex((prev) => {
      const next = Math.floor(Math.random() * FIVE_SCIENTIFIC_FACTS.length);
      return next === prev ? (prev + 1) % FIVE_SCIENTIFIC_FACTS.length : next;
    });
    setJustSaved(false);
    setJustCopied(false);

    if (window.innerWidth < 1024 && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setJustSaved(false);
    setJustCopied(false);
  };

  const handleSaveResult = () => {
    const now = new Date();
    const formattedTime = now.toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    const entry: SavedAssessment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formattedTime,
      studentName: studentName.trim(),
      className: classNameText.trim(),
      inputs: { ...inputs },
      totalScore: result.totalScore,
      level: result.level,
      levelLabel: result.levelLabel,
    };

    setSavedHistory((prev) => [entry, ...prev].slice(0, 12));
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2600);
  };

  const handleCopyPledge = async () => {
    const who =
      studentName.trim() || classNameText.trim()
        ? `${studentName.trim() || 'Học sinh THPT'}${
            classNameText.trim() ? ` - Lớp ${classNameText.trim()}` : ''
          }`
        : 'Học sinh THPT';

    const priorityActions = result.breakdowns
      .filter((b) => b.isExceedingRisk)
      .map((b) => `- ${b.recommendationTitle} (${b.citationId})`)
      .join('\n');

    const pledgeLines = [
      'CAM KẾT SỐNG XANH & SỨC KHỎE HỌC ĐƯỜNG (ECOHEALTH CHECK)',
      `Người thực hiện: ${who}`,
      `Chỉ số rủi ro hiện tại: ${result.totalScore}/100 (${result.levelLabel})`,
      `Thói quen hiện tại: ${inputs.sugaryDrinksPerWeek} ly đồ ngọt/tuần | ${inputs.plasticItemsPerDay} nhựa 1 lần/ngày | ngủ lúc ${formatBedtimeFromMinutes(inputs.bedtimeMinutes)} | ${inputs.greenMinutesPerDay} phút không gian xanh/ngày.`,
      '',
      priorityActions
        ? `Hành động ưu tiên trong tuần tới:\n${priorityActions}`
        : 'Hành động duy trì: Tiếp tục giữ vững thói quen không nhựa dùng 1 lần, hạn chế đường lỏng, ngủ đủ 8 tiếng và dành ≥30 phút ngoài trời mỗi ngày [1]–[4].',
      '',
      'Nguồn khoa học tham chiếu: Bjelik et al. (2023) [1], Prata et al. (2020) [2], Malik & Hu (2022) [3], Bộ Y tế & Viện Dinh dưỡng QG (2024) [4].',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(pledgeLines);
      setJustCopied(true);
      window.setTimeout(() => setJustCopied(false), 2600);
    } catch {
      // Fallback for restricted iframe clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = pledgeLines;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setJustCopied(true);
      window.setTimeout(() => setJustCopied(false), 2600);
    }
  };

  const handleLoadSaved = (savedInputs: HabitInputs) => {
    setInputs(savedInputs);
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteSaved = (id: string) => {
    setSavedHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearSaved = () => {
    setSavedHistory([]);
  };

  const scrollToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const bgImageSrc = '/src/assets/images/green_living_background_1796778473860.jpg';

  return (
    <div id="top" className="relative min-h-screen flex flex-col text-slate-900">
      {/* Ambient Green Living Background Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-emerald-50 via-[#F8FAF9] to-teal-50"
      >
        {!bgLoadError && (
          <img
            src={bgImageSrc}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgLoadError(true)}
            className="w-full h-full object-cover object-center opacity-22 scale-[1.02]"
          />
        )}
        <div className="absolute inset-0 bg-[#F8FAF9]/72 backdrop-blur-[1.5px]" />
      </div>

      <TopBar onStartClick={scrollToWorkspace} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Hero Banner with Green Living Photography Backdrop & Contrast Scrim */}
        <header className="relative overflow-hidden rounded-2xl border border-emerald-900/15 mb-8 sm:mb-10 bg-emerald-950">
          {!bgLoadError && (
            <img
              src={bgImageSrc}
              alt="Không gian xanh học đường với bình nước cá nhân và cây xanh"
              referrerPolicy="no-referrer"
              onError={() => setBgLoadError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-emerald-950/92 via-emerald-950/78 to-emerald-900/45"
          />

          <div className="relative z-10 max-w-3xl p-6 sm:p-10">
            <div className="text-xs font-medium text-emerald-200 tracking-wide">
              Dự án Cuối kì K11 · Sống Xanh & Sức Khỏe Học Đường · Dữ liệu [1]–[4]
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-2 leading-[1.15] text-balance">
              Đánh giá thói quen Sống Xanh và Sức khỏe Học đường
            </h1>
            <p className="text-sm sm:text-base text-emerald-50/90 mt-3 leading-relaxed">
              Nhập 4 chỉ số sinh hoạt hàng ngày để tính điểm rủi ro (0–100), đối chiếu trực tiếp với
              ngưỡng khuyến nghị từ 03 nghiên cứu khoa học quốc tế [1]–[3] và báo cáo thực trạng
              THPT Việt Nam [4].
            </p>
          </div>
        </header>

        {/* Primary 2-Zone Interactive Workspace */}
        <section
          id="danh-gia"
          ref={workspaceRef}
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          <div className="lg:col-span-5">
            <HabitInputPanel
              inputs={inputs}
              studentName={studentName}
              classNameText={classNameText}
              onChangeInputs={setInputs}
              onChangeStudentName={setStudentName}
              onChangeClassName={setClassNameText}
              onEvaluate={handleEvaluate}
              onReset={handleReset}
            />
          </div>

          <div ref={resultsRef} className="lg:col-span-7 scroll-mt-24">
            <RiskResultsPanel
              result={result}
              factIndex={factIndex}
              onChangeFactIndex={setFactIndex}
              onSaveResult={handleSaveResult}
              onCopyPledge={handleCopyPledge}
              justSaved={justSaved}
              justCopied={justCopied}
              evaluationCount={evaluationCount}
            />
          </div>
        </section>

        {/* Saved History, Comparison Table, 5 Facts, & 4 References */}
        <ScientificEvidenceSection
          savedHistory={savedHistory}
          onLoadSaved={handleLoadSaved}
          onDeleteSaved={handleDeleteSaved}
          onClearSaved={handleClearSaved}
        />
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            EcoHealth Check · Dự án K11: Sống Xanh & Sức Khỏe Học Đường
          </div>
          <div>
            Dữ liệu tham chiếu: Bjelik et al. (2023) · Prata et al. (2020) · Malik & Hu (2022) · Bộ Y tế VN (2024)
          </div>
        </div>
      </footer>
    </div>
  );
}
