export interface HabitInputs {
  sugaryDrinksPerWeek: number; // 0 - 14 ly/tuần
  plasticItemsPerDay: number; // 0 - 6 sản phẩm/ngày (step 0.5)
  bedtimeMinutes: number; // phút tính từ 20:00 (0 = 20:00, 150 = 22:30, 210 = 23:30, 360 = 02:00)
  greenMinutesPerDay: number; // 0 - 90 phút/ngày
}

export type RiskLevel = 'low' | 'medium' | 'high';

export interface DomainBreakdown {
  id: 'sugaryDrinks' | 'plasticWaste' | 'sleepSchedule' | 'greenSpace';
  label: string;
  shortLabel: string;
  userValueDisplay: string;
  recommendedDisplay: string;
  schoolAvgDisplay: string;
  riskPoints: number; // 0 - 25
  maxPoints: number;
  userNormalizedPercent: number; // 0 - 100 for bar chart (higher = worse risk or compared directly)
  thresholdNormalizedPercent: number;
  isExceedingRisk: boolean;
  statusText: string;
  citationId: string;
  recommendationTitle: string;
  recommendationDetail: string;
}

export interface AssessmentResult {
  totalScore: number; // 0 - 100
  level: RiskLevel;
  levelLabel: string;
  levelSubtitle: string;
  breakdowns: DomainBreakdown[];
  estimatedSleepHours: number;
  weeklyPlasticEstimate: number;
  yearlyPlasticEstimate: number;
}

export interface ScientificFact {
  id: number;
  citationKey: string;
  title: string;
  fact: string;
  sourceLabel: string;
  metricHighlight: string;
}

export interface ComparisonRow {
  criterion: string;
  internationalConclusion: string;
  schoolReality: string;
  intlCitation: string;
  realityCitation: string;
}

export interface ReferencePaper {
  id: string;
  authorsYear: string;
  title: string;
  publication: string;
  keyFinding: string;
  role: string;
}

export interface SavedAssessment {
  id: string;
  timestamp: string;
  studentName: string;
  className: string;
  inputs: HabitInputs;
  totalScore: number;
  level: RiskLevel;
  levelLabel: string;
}

export const DEFAULT_INPUTS: HabitInputs = {
  sugaryDrinksPerWeek: 3,
  plasticItemsPerDay: 1.5,
  bedtimeMinutes: 210, // 23:30
  greenMinutesPerDay: 15,
};

export const PRESET_SCENARIOS: Array<{
  id: string;
  label: string;
  description: string;
  inputs: HabitInputs;
}> = [
  {
    id: 'green-student',
    label: 'Học sinh Sống Xanh',
    description: 'Đạt chuẩn khuyến nghị [1]–[3]',
    inputs: {
      sugaryDrinksPerWeek: 1,
      plasticItemsPerDay: 0,
      bedtimeMinutes: 135, // 22:15
      greenMinutesPerDay: 40,
    },
  },
  {
    id: 'typical-vn',
    label: 'Phổ biến THPT đô thị',
    description: 'Theo số liệu Bộ Y tế 2024 [4]',
    inputs: {
      sugaryDrinksPerWeek: 4,
      plasticItemsPerDay: 1.5,
      bedtimeMinutes: 210, // 23:30
      greenMinutesPerDay: 15,
    },
  },
  {
    id: 'high-risk',
    label: 'Thói quen nguy cơ cao',
    description: 'Cần điều chỉnh ưu tiên',
    inputs: {
      sugaryDrinksPerWeek: 7,
      plasticItemsPerDay: 3,
      bedtimeMinutes: 270, // 00:30
      greenMinutesPerDay: 5,
    },
  },
];

export function formatBedtimeFromMinutes(minutesAfter20: number): string {
  const totalMinutes = (20 * 60 + minutesAfter20) % (24 * 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

export function parseTimeInputToMinutesAfter20(timeStr: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(timeStr);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;

  // Map 20:00..23:59 -> 0..239, 00:00..02:00 -> 240..360
  let minsFrom20: number;
  if (h >= 20) {
    minsFrom20 = (h - 20) * 60 + m;
  } else if (h <= 2) {
    minsFrom20 = (h + 4) * 60 + m;
  } else if (h < 12) {
    minsFrom20 = 360; // Clamp very late morning sleep to 02:00 max
  } else {
    minsFrom20 = 0; // Clamp afternoon/early evening to 20:00 min
  }
  return Math.max(0, Math.min(360, minsFrom20));
}

export function estimateSleepHours(bedtimeMinutesAfter20: number): number {
  // Assume standard high school wake-up time at 06:30 (630 mins after 20:00)
  const wakeUpAfter20 = 10.5 * 60; // 06:30
  const sleepMins = Math.max(0, wakeUpAfter20 - bedtimeMinutesAfter20);
  return Math.round((sleepMins / 60) * 10) / 10;
}

export function evaluateEcoHealth(inputs: HabitInputs): AssessmentResult {
  const { sugaryDrinksPerWeek, plasticItemsPerDay, bedtimeMinutes, greenMinutesPerDay } = inputs;

  // 1. Đồ uống có đường (0-25 điểm) — [3] Malik & Hu (2022)
  let drinkRisk = 0;
  if (sugaryDrinksPerWeek <= 2) {
    drinkRisk = Math.round((sugaryDrinksPerWeek / 2) * 6);
  } else {
    drinkRisk = Math.min(25, Math.round(13 + ((sugaryDrinksPerWeek - 2) / 5) * 12));
  }

  // 2. Nhựa dùng một lần (0-25 điểm) — [2] Prata et al. (2020)
  const plasticRisk = Math.min(
    25,
    Math.round(
      plasticItemsPerDay <= 1
        ? plasticItemsPerDay * 11
        : 11 + ((plasticItemsPerDay - 1) / 2) * 14
    )
  );

  // 3. Giờ đi ngủ (0-25 điểm) — [1], [3], [4] (22:30 = 150m để ngủ đủ 8h trước 06:30)
  let sleepRisk = 0;
  if (bedtimeMinutes <= 150) {
    sleepRisk = Math.round((bedtimeMinutes / 150) * 4);
  } else {
    sleepRisk = Math.min(25, Math.round(4 + ((bedtimeMinutes - 150) / 105) * 21));
  }

  // 4. Không gian xanh (0-25 điểm) — [1] Bjelik et al. (2023) (>=30 phút/ngày đạt chuẩn)
  let greenRisk = 0;
  if (greenMinutesPerDay >= 45) {
    greenRisk = 0;
  } else if (greenMinutesPerDay >= 30) {
    greenRisk = Math.round(((45 - greenMinutesPerDay) / 15) * 5);
  } else {
    greenRisk = Math.min(25, Math.round(5 + ((30 - greenMinutesPerDay) / 30) * 20));
  }

  const totalScore = Math.max(0, Math.min(100, drinkRisk + plasticRisk + sleepRisk + greenRisk));

  let level: RiskLevel = 'low';
  let levelLabel = 'An toàn · Rủi ro thấp';
  let levelSubtitle =
    'Thói quen sinh hoạt của bạn đang tiệm cận hoặc đạt chuẩn Sống Xanh học đường, giúp bảo vệ nhịp sinh học và giảm áp lực nhựa thải.';

  if (totalScore >= 67) {
    level = 'high';
    levelLabel = 'Nguy cơ cao · Cần điều chỉnh';
    levelSubtitle =
      'Nhiều chỉ số đang vượt ngưỡng khuyến nghị khoa học [1]–[3], làm gia tăng nguy cơ mệt mỏi buổi chiều, rối loạn chuyển hóa và phơi nhiễm vi nhựa.';
  } else if (totalScore >= 34) {
    level = 'medium';
    levelLabel = 'Cảnh báo · Rủi ro trung bình';
    levelSubtitle =
      'Một số thói quen đang nằm sát hoặc vượt ngưỡng an toàn [2]–[4]. Chỉ cần thay đổi 1–2 hành động nhỏ mỗi ngày sẽ kéo điểm rủi ro xuống rõ rệt.';
  }

  const sleepHours = estimateSleepHours(bedtimeMinutes);
  const bedtimeStr = formatBedtimeFromMinutes(bedtimeMinutes);

  const breakdowns: DomainBreakdown[] = [
    {
      id: 'sugaryDrinks',
      label: 'Đồ uống có đường',
      shortLabel: 'Trà sữa / Nước ngọt',
      userValueDisplay: `${sugaryDrinksPerWeek} ly/tuần`,
      recommendedDisplay: '≤ 2 ly/tuần',
      schoolAvgDisplay: '3–5 ly/tuần [4]',
      riskPoints: drinkRisk,
      maxPoints: 25,
      userNormalizedPercent: Math.min(100, Math.round((sugaryDrinksPerWeek / 7) * 100)),
      thresholdNormalizedPercent: Math.round((2 / 7) * 100),
      isExceedingRisk: sugaryDrinksPerWeek >= 3,
      statusText: sugaryDrinksPerWeek >= 3 ? 'Vượt ngưỡng (≥3 ly/tuần)' : 'Trong ngưỡng an toàn',
      citationId: '[3], [4]',
      recommendationTitle:
        sugaryDrinksPerWeek >= 3
          ? 'Cắt giảm dần đồ uống có đường tinh luyện'
          : 'Duy trì kiểm soát tốt đường lỏng',
      recommendationDetail:
        sugaryDrinksPerWeek >= 3
          ? `Bạn đang dùng ${sugaryDrinksPerWeek} ly/tuần (mốc ≥3 ly/tuần làm tăng 26% nguy cơ kháng insulin và uể oải giờ học chiều [3]). Hãy đặt mục tiêu giảm xuống tối đa 1–2 ly/tuần, chọn mức 30% đường hoặc thay bằng nước lọc, trà thảo mộc không đường.`
          : `Mức ${sugaryDrinksPerWeek} ly/tuần giúp ổn định đường huyết, tránh tụt năng lượng vào tiết học buổi chiều và bảo vệ giấc ngủ sâu [3].`,
    },
    {
      id: 'plasticWaste',
      label: 'Nhựa dùng một lần',
      shortLabel: 'Ly / Chai nhựa',
      userValueDisplay: `${plasticItemsPerDay} sp/ngày`,
      recommendedDisplay: '0–0.5 sp/ngày',
      schoolAvgDisplay: '1.5–2 sp/ngày [4]',
      riskPoints: plasticRisk,
      maxPoints: 25,
      userNormalizedPercent: Math.min(100, Math.round((plasticItemsPerDay / 4) * 100)),
      thresholdNormalizedPercent: Math.round((0.5 / 4) * 100),
      isExceedingRisk: plasticItemsPerDay > 0.5,
      statusText: plasticItemsPerDay > 0.5 ? 'Vượt ngưỡng an toàn' : 'Đạt chuẩn Sống Xanh',
      citationId: '[2], [4]',
      recommendationTitle:
        plasticItemsPerDay > 0.5
          ? 'Thay thế bằng bình giữ nhiệt & ly cá nhân'
          : 'Thói quen giảm nhựa xuất sắc',
      recommendationDetail:
        plasticItemsPerDay > 0.5
          ? `Với ${plasticItemsPerDay} sản phẩm nhựa/ngày (~${Math.round(plasticItemsPerDay * 365)} món/năm), ly nhựa đựng đồ nóng/lạnh có thể giải phóng vi nhựa và phụ gia BPA/Phthalates [2]. Hãy mang bình inox cá nhân đến trường và từ chối ống hút, túi nilon khi mua nước.`
          : 'Bạn gần như loại bỏ được nguồn phơi nhiễm vi nhựa từ ly/chai dùng một lần, góp phần cắt giảm rác thải nhựa học đường [2], [4].',
    },
    {
      id: 'sleepSchedule',
      label: 'Giờ đi ngủ & Nhịp sinh học',
      shortLabel: 'Giờ ngủ trung bình',
      userValueDisplay: `${bedtimeStr} (~${sleepHours}h ngủ)`,
      recommendedDisplay: '≤ 22:30 (≥ 8h)',
      schoolAvgDisplay: '> 23:30 (<35% đủ 8h) [4]',
      riskPoints: sleepRisk,
      maxPoints: 25,
      userNormalizedPercent: Math.min(100, Math.round((bedtimeMinutes / 300) * 100)),
      thresholdNormalizedPercent: Math.round((150 / 300) * 100),
      isExceedingRisk: bedtimeMinutes > 150,
      statusText: bedtimeMinutes > 150 ? 'Ngủ muộn / Thiếu ngủ' : 'Đảm bảo ≥ 8 giờ ngủ',
      citationId: '[1], [3], [4]',
      recommendationTitle:
        bedtimeMinutes > 150
          ? 'Thiết lập khung giờ "tắt màn hình" lúc 22:15'
          : 'Nhịp sinh học ổn định',
      recommendationDetail:
        bedtimeMinutes > 150
          ? `Đi ngủ lúc ${bedtimeStr} khiến thời lượng ngủ chỉ khoảng ${sleepHours} tiếng (dưới chuẩn 8 tiếng của học sinh THPT [4]). Hãy lùi giờ ngủ sớm hơn 15–20 phút mỗi 3 ngày, hạn chế trà sữa/caffeine sau 15:00 và tránh ánh sáng xanh trước khi ngủ.`
          : `Giờ ngủ ${bedtimeStr} giúp bạn đạt ~${sleepHours} tiếng nghỉ ngơi, phục hồi trí nhớ và điều hòa hormone tăng trưởng hiệu quả.`,
    },
    {
      id: 'greenSpace',
      label: 'Tiếp xúc không gian xanh',
      shortLabel: 'Hoạt động ngoài trời',
      userValueDisplay: `${greenMinutesPerDay} phút/ngày`,
      recommendedDisplay: '≥ 30 phút/ngày',
      schoolAvgDisplay: 'Ít ra sân giờ chơi [4]',
      riskPoints: greenRisk,
      maxPoints: 25,
      // For chart: represent "mức thiếu hụt không gian xanh" or display actual vs target cleanly
      userNormalizedPercent: Math.min(100, Math.round((greenMinutesPerDay / 60) * 100)),
      thresholdNormalizedPercent: Math.round((30 / 60) * 100),
      isExceedingRisk: greenMinutesPerDay < 30,
      statusText: greenMinutesPerDay < 30 ? 'Chưa đủ 30 phút/ngày' : 'Đạt chuẩn không gian xanh',
      citationId: '[1], [4]',
      recommendationTitle:
        greenMinutesPerDay < 30
          ? 'Tận dụng 15 phút ra chơi dưới sân trường nhiều cây xanh'
          : 'Duy trì kết nối thiên nhiên hàng ngày',
      recommendationDetail:
        greenMinutesPerDay < 30
          ? `Thời lượng ${greenMinutesPerDay} phút/ngày chưa đủ để tối ưu hóa lợi ích hạ cortisol. Theo Bjelik et al. (2023) [1], tiếp xúc cây xanh đều đặn giúp giảm 24% căng thẳng và tăng 18% sức khỏe tinh thần. Hãy đi bộ dưới sân trường có bóng cây hoặc chăm sóc góc xanh lớp học.`
          : `Với ${greenMinutesPerDay} phút/ngày ngoài trời, bạn đang tận dụng tốt "liều thuốc tự nhiên" giúp hạ cortisol và tăng tập trung học tập [1].`,
    },
  ];

  return {
    totalScore,
    level,
    levelLabel,
    levelSubtitle,
    breakdowns,
    estimatedSleepHours: sleepHours,
    weeklyPlasticEstimate: Math.round(plasticItemsPerDay * 7 * 10) / 10,
    yearlyPlasticEstimate: Math.round(plasticItemsPerDay * 365),
  };
}

export const FIVE_SCIENTIFIC_FACTS: ScientificFact[] = [
  {
    id: 1,
    citationKey: '[1]',
    title: 'Sự thật 1 · Không gian xanh hạ 24% hormone căng thẳng',
    fact: 'Tiếp xúc thường xuyên với không gian xanh trong khuôn viên trường học giúp giảm tới 24% mức độ căng thẳng (cortisol) và cải thiện 18% điểm số sức khỏe tinh thần ở lứa tuổi thanh thiếu niên.',
    sourceLabel: 'Bjelik et al. (2023) · Environmental Research',
    metricHighlight: '-24% Cortisol',
  },
  {
    id: 2,
    citationKey: '[2]',
    title: 'Sự thật 2 · Hàng triệu hạt vi nhựa từ một chiếc ly dùng một lần',
    fact: 'Một chiếc ly nhựa hoặc chai nhựa dùng một lần khi đựng đồ uống nóng/lạnh có thể giải phóng hàng nghìn đến hàng triệu hạt vi nhựa cùng phụ gia nội tiết (BPA, Phthalates) đi thẳng vào cơ thể người trẻ.',
    sourceLabel: 'Prata et al. (2020) · Science of The Total Environment',
    metricHighlight: 'Vi nhựa & BPA',
  },
  {
    id: 3,
    citationKey: '[3]',
    title: 'Sự thật 3 · ≥3 ly trà sữa/tuần tăng 26% nguy cơ rối loạn chuyển hóa',
    fact: 'Tiêu thụ đồ uống có đường (trà sữa, nước ngọt đóng chai) từ 3 lần/tuần trở lên làm tăng 26% nguy cơ kháng insulin, rối loạn giấc ngủ và giảm khả năng duy trì sự tỉnh táo trong giờ học buổi chiều.',
    sourceLabel: 'Malik & Hu (2022) · Nature Reviews Endocrinology',
    metricHighlight: '+26% Rủi ro',
  },
  {
    id: 4,
    citationKey: '[4]',
    title: 'Sự thật 4 · Hơn 62% học sinh THPT uống đồ ngọt vượt ngưỡng an toàn',
    fact: 'Tại các trường THPT đô thị Việt Nam, hơn 62% học sinh tiêu thụ trà sữa hoặc nước ngọt đóng chai 3–5 lần/tuần và tỷ lệ học sinh ngủ đủ 8 tiếng/ngày chỉ đạt dưới 35%.',
    sourceLabel: 'Bộ Y tế & Viện Dinh dưỡng Quốc gia (2024)',
    metricHighlight: '>62% Vượt ngưỡng',
  },
  {
    id: 5,
    citationKey: '[4]',
    title: 'Sự thật 5 · 1.5–2 sản phẩm nhựa thải ra mỗi học sinh/ngày',
    fact: 'Trung bình mỗi học sinh thải ra 1.5 đến 2 sản phẩm nhựa dùng một lần mỗi ngày tại trường học, tạo áp lực kép lên cả hệ sinh thái khuôn viên và sức khỏe nội tiết cá nhân.',
    sourceLabel: 'Bộ Y tế & Viện Dinh dưỡng Quốc gia (2024)',
    metricHighlight: '1.5–2 Nhựa/ngày',
  },
];

export const COMPARISON_TABLE_ROWS: ComparisonRow[] = [
  {
    criterion: 'Không gian xanh & Tinh thần',
    internationalConclusion:
      'Tiếp xúc cây xanh đều đặn giúp giảm 24% hormone căng thẳng (cortisol) và tăng 18% điểm số sức khỏe tâm thần ở thanh thiếu niên.',
    schoolReality:
      'Khuôn viên trường đô thị còn hạn chế mảng xanh; đa số học sinh ít vận động ngoài trời vào giờ ra chơi.',
    intlCitation: '[1]',
    realityCitation: '[4]',
  },
  {
    criterion: 'Rác thải nhựa & Vi nhựa',
    internationalConclusion:
      'Đồ nhựa dùng một lần đựng đồ uống nóng/lạnh giải phóng hàng triệu hạt vi nhựa và chất gây rối loạn nội tiết BPA, Phthalates.',
    schoolReality:
      'Trung bình mỗi học sinh dùng 1.5 – 2 ly/chai nhựa mỗi ngày tại trường, chủ yếu để đựng trà sữa và nước ngọt.',
    intlCitation: '[2]',
    realityCitation: '[4]',
  },
  {
    criterion: 'Đồ uống có đường',
    internationalConclusion:
      'Uống >3 ly/tuần làm tăng 26% nguy cơ kháng insulin, rối loạn chuyển hóa và suy giảm tỉnh táo vào giờ học buổi chiều.',
    schoolReality:
      'Hơn 62% học sinh THPT đô thị tiêu thụ 3 – 5 ly trà sữa hoặc nước ngọt đóng chai mỗi tuần.',
    intlCitation: '[3]',
    realityCitation: '[4]',
  },
  {
    criterion: 'Giấc ngủ & Nhịp sinh học',
    internationalConclusion:
      'Đường tinh luyện cao kết hợp thiếu vận động dưới không gian xanh làm suy giảm rõ rệt chất lượng giấc ngủ sâu.',
    schoolReality:
      'Dưới 35% học sinh THPT ngủ đủ 8 tiếng/ngày; phổ biến thói quen thức khuya sau 23h30.',
    intlCitation: '[1], [3]',
    realityCitation: '[4]',
  },
];

export const REFERENCE_PAPERS: ReferencePaper[] = [
  {
    id: '[1]',
    authorsYear: 'Bjelik, M., et al. (2023)',
    title: 'Green space exposure and adolescent mental health: A systematic review and meta-analysis.',
    publication: 'Environmental Research, 216, 114620.',
    keyFinding:
      'Tiếp xúc thường xuyên với không gian xanh trường học giúp giảm 24% mức độ căng thẳng (cortisol) và cải thiện 18% sức khỏe tinh thần ở lứa tuổi thanh thiếu niên.',
    role: 'Nghiên cứu quốc tế · Không gian xanh',
  },
  {
    id: '[2]',
    authorsYear: 'Prata, J. C., et al. (2020)',
    title: 'Environmental exposure to microplastics: An overview on possible human health effects.',
    publication: 'Science of The Total Environment, 702, 134455.',
    keyFinding:
      'Sử dụng đồ nhựa dùng một lần đựng đồ uống nóng/lạnh giải phóng hàng triệu hạt vi nhựa và phụ gia nội tiết (BPA, Phthalates), gây rối loạn chuyển hóa và viêm mãn tính.',
    role: 'Nghiên cứu quốc tế · Vi nhựa & Nhựa 1 lần',
  },
  {
    id: '[3]',
    authorsYear: 'Malik, V. S., & Hu, F. B. (2022)',
    title: 'The role of sugar-sweetened beverages in the global epidemics of obesity and chronic diseases.',
    publication: 'Nature Reviews Endocrinology, 18(4), 205–218.',
    keyFinding:
      'Tiêu thụ đồ uống có đường trên 3 lần/tuần làm tăng 26% nguy cơ kháng insulin, rối loạn giấc ngủ và giảm khả năng duy trì tỉnh táo giờ học buổi chiều.',
    role: 'Nghiên cứu quốc tế · Đồ uống có đường',
  },
  {
    id: '[4]',
    authorsYear: 'Bộ Y tế Việt Nam & Viện Dinh dưỡng Quốc gia (2024)',
    title: 'Báo cáo thực trạng dinh dưỡng, thói quen sử dụng đồ uống có đường và rác thải nhựa học đường tại các trường THPT đô thị Việt Nam.',
    publication: 'Báo cáo thực trạng quốc gia 2024.',
    keyFinding:
      '>62% học sinh THPT uống trà sữa/nước ngọt 3–5 lần/tuần; thải 1.5–2 sản phẩm nhựa/ngày; dưới 35% học sinh ngủ đủ 8 tiếng/ngày.',
    role: 'Nguồn thực tế đối chiếu · THPT Việt Nam',
  },
];
