import type {
  ChatSession,
  ClassLeaderboardEntry,
  DemoClassStudent,
  RankTier,
  RewardItem,
  RiskLevel,
  StuckChoiceId,
  SubjectName,
  ThinkBridgeState,
} from '../types/thinkbridge';

export const MASCOT_IDLE_IMG = '/src/assets/images/mascot_soc_nau_1795930215997.jpg';
export const MASCOT_CELEBRATE_IMG = '/src/assets/images/mascot_celebrate_1795930216849.jpg';
export const HERO_STUDY_IMG = '/src/assets/images/hero_thinkbridge_study_1795930217297.jpg';

export const SLOGAN_VI = 'Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án';

export const MAX_HINTS_PER_SESSION = 4;
export const HINT_COOLDOWN_SECONDS = 10;
export const CHESTNUT_REWARD_PER_GOOD_STEP = 5;

export const SUBJECT_OPTIONS: SubjectName[] = [
  'Toán',
  'Khoa học tự nhiên',
  'Ngữ văn',
  'Lịch sử',
  'Địa lý',
  'GDCD',
  'Tiếng Anh',
];

export const STUCK_CHOICES: Array<{id: StuckChoiceId; label: string}> = [
  {id: 'A', label: 'Chưa hiểu đề bài đang hỏi gì'},
  {id: 'B', label: 'Không nhớ công thức / kiến thức nền'},
  {id: 'C', label: 'Chưa biết bắt đầu từ bước nào'},
  {id: 'D', label: 'Bị sai hoặc rối ở bước tính toán'},
];

export const SUBJECT_MICRO_QUESTIONS: Record<SubjectName, string> = {
  Toán: 'Trong đề bài trên, đại lượng nào đang cần tìm và cậu định dùng phép tính hay công thức nào ở bước đầu?',
  'Khoa học tự nhiên':
    'Cậu thấy bài này nhắc đến hiện tượng hoặc đại lượng vật lý/hóa học/sinh học nào đã học ở cấp 2?',
  'Ngữ văn': 'Chi tiết hoặc hình ảnh nào trong đoạn trích khiến cậu chú ý nhất, và cậu nghĩ nó gợi cảm xúc gì?',
  'Lịch sử': 'Sự kiện này diễn ra trong bối cảnh nào và nhân vật/mốc thời gian nào đóng vai trò mở đầu?',
  'Địa lý': 'Yếu tố tự nhiên hay kinh tế nào đang tác động trực tiếp đến hiện tượng trong câu hỏi?',
  GDCD: 'Trong tình huống này, hành vi nào thể hiện sự tôn trọng và trách nhiệm theo chuẩn mực bài học?',
  'Tiếng Anh': 'Câu này đang nói về thời điểm nào (hiện tại, quá khứ hay tương lai) và chủ ngữ là số ít hay số nhiều?',
};

export function getRiskLevelFromScore(score: number): RiskLevel {
  if (score >= 65) return 'red';
  if (score >= 35) return 'yellow';
  return 'green';
}

export function getRiskLabelVi(level: RiskLevel): string {
  if (level === 'green') return 'Xanh · Đang học ổn, còn chủ động';
  if (level === 'yellow') return 'Vàng · Cần theo dõi';
  return 'Đỏ · Đang phụ thuộc AI nhiều';
}

export function clampRiskScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export const SAMPLE_EXERCISES: Array<{
  id: string;
  subject: SubjectName;
  label: string;
  prompt: string;
}> = [
  {
    id: 'math-linear',
    subject: 'Toán',
    label: 'Tìm x: 3(x - 2) + 5 = 20',
    prompt: 'Cậu ơi giúp tớ bài Toán: Tìm x biết 3(x - 2) + 5 = 20.',
  },
  {
    id: 'science-speed',
    subject: 'Khoa học tự nhiên',
    label: 'Tính tốc độ: 12 km trong 45 phút',
    prompt: 'Một bạn đi xe đạp quãng đường 12 km hết 45 phút. Tính tốc độ của bạn ấy theo đơn vị km/h.',
  },
  {
    id: 'lit-poetry',
    subject: 'Ngữ văn',
    label: 'Cảm nhận chi tiết nhân hóa mùa thu',
    prompt: 'Trong câu thơ "Chị gió thì thầm cùng hàng cây trước sân", biện pháp tu từ nào nổi bật và có tác dụng gì?',
  },
  {
    id: 'history-bachdang',
    subject: 'Lịch sử',
    label: 'Ý nghĩa chiến thắng Bạch Đằng năm 938',
    prompt: 'Vì sao chiến thắng Bạch Đằng năm 938 của Ngô Quyền lại là bước ngoặt lớn của lịch sử dân tộc?',
  },
];

export const RANK_TIERS: Array<{
  tier: RankTier;
  minPoints: number;
  maxPoints: number | null;
  tagline: string;
}> = [
  {tier: 'Đồng', minPoints: 0, maxPoints: 149, tagline: 'Khởi động thói quen tự nghĩ'},
  {tier: 'Bạc', minPoints: 150, maxPoints: 299, tagline: 'Kiên trì thử trước khi xem đáp án'},
  {tier: 'Vàng', minPoints: 300, maxPoints: 499, tagline: 'Tư duy chủ động vững vàng'},
  {tier: 'Bạch kim', minPoints: 500, maxPoints: null, tagline: 'Bậc thầy tự học thông minh'},
];

export function getRankForPoints(points: number): RankTier {
  if (points >= 500) return 'Bạch kim';
  if (points >= 300) return 'Vàng';
  if (points >= 150) return 'Bạc';
  return 'Đồng';
}

export function createFreshChatSession(subject: SubjectName = 'Toán'): ChatSession {
  const now = new Date();
  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'Cuộc trò chuyện mới',
    gradeLevel: 'Cấp 2 (THCS)',
    subject,
    messages: [],
    hintCount: 0,
    checkCount: 0,
    wrongAttemptCount: 0,
    hasSelfAttempted: false,
    isGateOpen: false,
    pendingGateAction: null,
    gateReason: null,
    solutionUnlocked: false,
    riskScore: 15,
    lastHintTimestamp: null,
    updatedAt: now.toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit'}),
  };
}

const STARTER_SESSION_1: ChatSession = {
  id: 'chat-starter-1',
  title: 'Tìm x: 2x + 7 = 19',
  gradeLevel: 'Cấp 2 (THCS)',
  subject: 'Toán',
  messages: [
    {
      id: 'm-s1-1',
      role: 'user',
      text: 'Tớ đang làm bài: Tìm x biết 2x + 7 = 19. Cậu gợi ý giúp tớ bước đầu với!',
      actionType: 'ask',
      timestamp: '09:10',
    },
    {
      id: 'm-s1-2',
      role: 'assistant',
      text: 'Chào cậu! Tớ gợi ý bước đầu khoảng 35% thôi nhé:\nĐể tìm được x, cậu thử nghĩ cách đưa số +7 sang vế phải để bên trái chỉ còn lại 2x.\n\nCâu hỏi nhỏ cho cậu: Khi chuyển +7 sang vế phải thì dấu cộng sẽ đổi thành dấu gì nhỉ?',
      actionType: 'ask',
      stepLabel: 'Gợi ý mở đầu (35%)',
      timestamp: '09:10',
    },
    {
      id: 'm-s1-3',
      role: 'user',
      text: 'Tớ chuyển sang thành 2x = 19 - 7 = 12, xong chia 2 được x = 6 đúng không cậu?',
      actionType: 'check_work',
      timestamp: '09:11',
    },
    {
      id: 'm-s1-4',
      role: 'assistant',
      text: 'Chuẩn không cần chỉnh! Cậu chuyển vế đổi dấu từ +7 thành -7 và chia 2 cực kỳ chính xác. Hoan hô tinh thần tự nghĩ của cậu!',
      actionType: 'check_work',
      stepLabel: 'Kiểm tra: Đúng hướng',
      timestamp: '09:11',
    },
  ],
  hintCount: 1,
  checkCount: 1,
  wrongAttemptCount: 0,
  hasSelfAttempted: true,
  isGateOpen: false,
  pendingGateAction: null,
  gateReason: null,
  solutionUnlocked: false,
  riskScore: 12,
  lastHintTimestamp: null,
  updatedAt: '09:11',
};

const STARTER_SESSION_2: ChatSession = createFreshChatSession('Toán');

export const INITIAL_THINKBRIDGE_STATE: ThinkBridgeState = {
  student: {
    name: 'Nguyễn Minh Anh',
    className: 'Lớp 7A2',
    points: 265,
    chestnuts: 72,
    monthlyChestnutsEarned: 72,
    monthlyChestnutCap: 200,
    selfTryBeforeAsk: 14,
    proactiveRate: 84,
    stepsSubmitted: 29,
    weeklyGoalTarget: 35,
    weeklyGoalTitle: 'Gửi ít nhất 35 bước tự làm trong tuần trước khi mở đáp án',
  },
  chatSessions: [STARTER_SESSION_2, STARTER_SESSION_1],
  activeSessionId: STARTER_SESSION_2.id,
  journalEntries: [
    {
      id: 'j-1',
      subject: 'Toán',
      questionSummary: 'Tìm tỉ lệ phần trăm giảm giá của một chiếc ba lô học sinh',
      selfAttemptSummary: 'Tính số tiền được giảm = 320.000 × 15% = 48.000đ rồi lấy giá gốc trừ đi',
      pointsEarned: 15,
      chestnutsEarned: 5,
      dateLabel: 'Hôm nay',
    },
    {
      id: 'j-2',
      subject: 'Khoa học tự nhiên',
      questionSummary: 'Đổi đơn vị tốc độ từ m/s sang km/h trong bài chuyển động đều',
      selfAttemptSummary: 'Thử nhân với 3,6 vì 1 km = 1000 m và 1 giờ = 3600 giây',
      pointsEarned: 15,
      chestnutsEarned: 5,
      dateLabel: 'Hôm qua',
    },
    {
      id: 'j-3',
      subject: 'Ngữ văn',
      questionSummary: 'Tìm biện pháp tu từ nhân hóa trong khổ thơ về mùa thu',
      selfAttemptSummary: 'Nhận ra từ "chị gió thì thầm" gán hành động của người cho gió',
      pointsEarned: 15,
      chestnutsEarned: 5,
      dateLabel: '2 ngày trước',
    },
  ],
  redeemedRewards: [
    {
      id: 'red-init-1',
      rewardId: 'rew-sticker',
      name: 'Bộ Sticker Sóc Nâu Tư Duy',
      cost: 15,
      redeemedAt: '3 ngày trước',
    },
  ],
  teacherNotes: {
    'stu-3': {
      studentId: 'stu-3',
      note: 'Đã nhắc nhẹ Vy dùng nháp 1 dòng trước khi mở lời giải ở tiết Toán chiều thứ Tư.',
      updatedAt: 'Hôm qua · 16:40',
    },
    'stu-6': {
      studentId: 'stu-6',
      note: 'Hẹn trao đổi 5 phút cuối giờ cùng Kiệt để hướng dẫn cách tách bài toán thành 2 bước nhỏ.',
      updatedAt: 'Hôm nay · 09:15',
    },
  },
};

export const CLASS_LEADERBOARD_BASE: ClassLeaderboardEntry[] = [
  {id: 'lb-1', name: 'Hoàng Khánh Linh', className: '7A2', points: 520, proactiveRate: 94},
  {id: 'lb-2', name: 'Trần Quốc Bảo', className: '7A2', points: 410, proactiveRate: 89},
  {id: 'lb-3', name: 'Vũ Ngọc Hân', className: '7A2', points: 335, proactiveRate: 86},
  {id: 'lb-me', name: 'Nguyễn Minh Anh (Bạn)', className: '7A2', points: 265, proactiveRate: 84, isCurrentUser: true},
  {id: 'lb-4', name: 'Phạm Gia Huy', className: '7A2', points: 230, proactiveRate: 76},
  {id: 'lb-5', name: 'Lê Thảo Vy', className: '7A2', points: 165, proactiveRate: 61},
  {id: 'lb-6', name: 'Bùi Đức Thịnh', className: '7A2', points: 130, proactiveRate: 52},
  {id: 'lb-7', name: 'Đặng Tuấn Kiệt', className: '7A2', points: 95, proactiveRate: 38},
];

export const REWARD_SHOP_ITEMS: RewardItem[] = [
  {
    id: 'rew-sticker',
    name: 'Bộ Sticker Sóc Nâu Tư Duy',
    description: '12 hình dán trang trí vở ghi chép chủ đề học đường xanh biển.',
    cost: 15,
    category: 'Văn phòng phẩm',
    iconKey: 'sticker',
  },
  {
    id: 'rew-pen',
    name: 'Bút Highlight Cam Hạt Dẻ',
    description: 'Bút đánh dấu ý chính 2 đầu màu cam ấm và xanh biển.',
    cost: 25,
    category: 'Văn phòng phẩm',
    iconKey: 'pen',
  },
  {
    id: 'rew-notebook',
    name: 'Sổ Tay Nháp Thông Minh',
    description: 'Sổ caro 120 trang chia cột Gợi ý – Tự thử dành cho môn Toán.',
    cost: 40,
    category: 'Dụng cụ học tập',
    iconKey: 'notebook',
  },
  {
    id: 'rew-badge',
    name: 'Huy Hiệu "Tự Nghĩ Trước"',
    description: 'Huy hiệu cài cặp xác nhận danh hiệu học tập chủ động của lớp.',
    cost: 55,
    category: 'Khen thưởng lớp',
    iconKey: 'badge',
  },
  {
    id: 'rew-pass',
    name: 'Thẻ Ưu Tiên Chọn Chỗ 1 Tuần',
    description: 'Đặc quyền đổi chỗ ngồi nhóm học tập cùng bạn thân trong lớp.',
    cost: 80,
    category: 'Đặc quyền lớp học',
    iconKey: 'pass',
  },
  {
    id: 'rew-bottle',
    name: 'Bình Nước Học Đường ThinkBridge',
    description: 'Bình giữ nhiệt 500ml màu xanh biển học đường khắc hình Sóc Nâu.',
    cost: 110,
    category: 'Quà đặc biệt',
    iconKey: 'bottle',
  },
];

export const DEMO_CLASS_STUDENTS: DemoClassStudent[] = [
  {
    id: 'stu-1',
    name: 'Nguyễn Minh Anh',
    className: '7A2',
    recentTopic: 'Phương trình bậc nhất',
    snapshots: {
      today: {
        risk: 'green',
        selfTryRate: 88,
        earlySolutionClicks: 0,
        stepsSubmitted: 5,
        sessionsCount: 2,
        trendLabel: 'Tăng đều',
        reasonSummary: 'Luôn viết nháp trước khi mở đáp án',
      },
      '7days': {
        risk: 'green',
        selfTryRate: 84,
        earlySolutionClicks: 1,
        stepsSubmitted: 29,
        sessionsCount: 14,
        trendLabel: '+6% tuần này',
        reasonSummary: 'Giữ nhịp tự thử tốt ở môn Toán và Khoa học tự nhiên',
      },
      '30days': {
        risk: 'green',
        selfTryRate: 81,
        earlySolutionClicks: 4,
        stepsSubmitted: 98,
        sessionsCount: 46,
        trendLabel: '+11% tháng',
        reasonSummary: 'Tiến bộ rõ từ tuần thứ 2 của tháng',
      },
    },
  },
  {
    id: 'stu-2',
    name: 'Hoàng Khánh Linh',
    className: '7A2',
    recentTopic: 'Tam giác cân & Đường trung trực',
    snapshots: {
      today: {
        risk: 'green',
        selfTryRate: 95,
        earlySolutionClicks: 0,
        stepsSubmitted: 7,
        sessionsCount: 3,
        trendLabel: 'Ổn định cao',
        reasonSummary: 'Chủ động giải trọn vẹn cả 3 bài tập hôm nay',
      },
      '7days': {
        risk: 'green',
        selfTryRate: 94,
        earlySolutionClicks: 0,
        stepsSubmitted: 38,
        sessionsCount: 17,
        trendLabel: '+4% tuần này',
        reasonSummary: 'Đứng đầu lớp về tỷ lệ tự suy nghĩ',
      },
      '30days': {
        risk: 'green',
        selfTryRate: 92,
        earlySolutionClicks: 2,
        stepsSubmitted: 142,
        sessionsCount: 61,
        trendLabel: 'Bạch kim',
        reasonSummary: 'Duy trì phong độ chủ động xuất sắc cả tháng',
      },
    },
  },
  {
    id: 'stu-3',
    name: 'Lê Thảo Vy',
    className: '7A2',
    recentTopic: 'Tỉ lệ thức & Đại lượng tỉ lệ',
    snapshots: {
      today: {
        risk: 'yellow',
        selfTryRate: 58,
        earlySolutionClicks: 2,
        stepsSubmitted: 2,
        sessionsCount: 3,
        trendLabel: 'Giảm nhẹ',
        reasonSummary: 'Xin gợi ý nhanh 2 lần ở bài tỉ lệ thức',
      },
      '7days': {
        risk: 'yellow',
        selfTryRate: 61,
        earlySolutionClicks: 6,
        stepsSubmitted: 14,
        sessionsCount: 11,
        trendLabel: '-5% tuần này',
        reasonSummary: 'Thường bỏ qua bước nháp khi gặp bài có lời văn',
      },
      '30days': {
        risk: 'yellow',
        selfTryRate: 66,
        earlySolutionClicks: 16,
        stepsSubmitted: 52,
        sessionsCount: 39,
        trendLabel: 'Dao động',
        reasonSummary: 'Cần nhắc chia nhỏ đề toán có lời văn',
      },
    },
  },
  {
    id: 'stu-4',
    name: 'Trần Quốc Bảo',
    className: '7A2',
    recentTopic: 'Chuyển động đều & Đồ thị',
    snapshots: {
      today: {
        risk: 'green',
        selfTryRate: 90,
        earlySolutionClicks: 0,
        stepsSubmitted: 4,
        sessionsCount: 2,
        trendLabel: 'Ổn định',
        reasonSummary: 'Hoàn thành bước tự thử nhanh và chính xác',
      },
      '7days': {
        risk: 'green',
        selfTryRate: 89,
        earlySolutionClicks: 1,
        stepsSubmitted: 31,
        sessionsCount: 13,
        trendLabel: '+3% tuần này',
        reasonSummary: 'Thường xuyên dùng Kiểm tra bài làm để đối chiếu nháp',
      },
      '30days': {
        risk: 'green',
        selfTryRate: 87,
        earlySolutionClicks: 3,
        stepsSubmitted: 115,
        sessionsCount: 51,
        trendLabel: 'Vàng',
        reasonSummary: 'Tự tin hơn nhiều với bài tập Khoa học tự nhiên',
      },
    },
  },
  {
    id: 'stu-5',
    name: 'Phạm Gia Huy',
    className: '7A2',
    recentTopic: 'Câu điều kiện & Thì tương lai',
    snapshots: {
      today: {
        risk: 'yellow',
        selfTryRate: 64,
        earlySolutionClicks: 1,
        stepsSubmitted: 3,
        sessionsCount: 2,
        trendLabel: 'Cần khích lệ',
        reasonSummary: 'Viết bước làm ngắn, hay xin thêm gợi ý sớm',
      },
      '7days': {
        risk: 'green',
        selfTryRate: 76,
        earlySolutionClicks: 3,
        stepsSubmitted: 21,
        sessionsCount: 12,
        trendLabel: '+2% tuần này',
        reasonSummary: 'Trong 7 ngày vẫn giữ mức chủ động khá tốt',
      },
      '30days': {
        risk: 'yellow',
        selfTryRate: 69,
        earlySolutionClicks: 14,
        stepsSubmitted: 68,
        sessionsCount: 44,
        trendLabel: 'Cải thiện nhẹ',
        reasonSummary: 'Môn Tiếng Anh tự thử tốt hơn môn Toán',
      },
    },
  },
  {
    id: 'stu-6',
    name: 'Đặng Tuấn Kiệt',
    className: '7A2',
    recentTopic: 'Rút gọn biểu thức đại số',
    snapshots: {
      today: {
        risk: 'red',
        selfTryRate: 25,
        earlySolutionClicks: 4,
        stepsSubmitted: 1,
        sessionsCount: 4,
        trendLabel: 'Cần hỗ trợ',
        reasonSummary: 'Xin lời giải sớm ở 4/4 bài tập hôm nay',
      },
      '7days': {
        risk: 'red',
        selfTryRate: 38,
        earlySolutionClicks: 11,
        stepsSubmitted: 7,
        sessionsCount: 14,
        trendLabel: '-14% tuần này',
        reasonSummary: 'Có dấu hiệu nản khi gặp biểu thức nhiều ngoặc',
      },
      '30days': {
        risk: 'red',
        selfTryRate: 44,
        earlySolutionClicks: 31,
        stepsSubmitted: 26,
        sessionsCount: 42,
        trendLabel: 'Giảm liên tiếp',
        reasonSummary: 'Cần giáo viên đồng hành gợi mở từng bước cơ bản',
      },
    },
  },
  {
    id: 'stu-7',
    name: 'Vũ Ngọc Hân',
    className: '7A2',
    recentTopic: 'Phân tích đoạn thơ hiện đại',
    snapshots: {
      today: {
        risk: 'green',
        selfTryRate: 85,
        earlySolutionClicks: 0,
        stepsSubmitted: 4,
        sessionsCount: 2,
        trendLabel: 'Chủ động',
        reasonSummary: 'Tự nêu dàn ý 3 câu trước khi nhờ AI góp ý',
      },
      '7days': {
        risk: 'green',
        selfTryRate: 86,
        earlySolutionClicks: 1,
        stepsSubmitted: 27,
        sessionsCount: 11,
        trendLabel: '+5% tuần này',
        reasonSummary: 'Rất chăm viết nháp chi tiết ở môn Ngữ văn',
      },
      '30days': {
        risk: 'green',
        selfTryRate: 84,
        earlySolutionClicks: 4,
        stepsSubmitted: 103,
        sessionsCount: 48,
        trendLabel: 'Tăng đều',
        reasonSummary: 'Học tập cân bằng giữa các môn',
      },
    },
  },
  {
    id: 'stu-8',
    name: 'Bùi Đức Thịnh',
    className: '7A2',
    recentTopic: 'Tính chất ba đường cao tam giác',
    snapshots: {
      today: {
        risk: 'red',
        selfTryRate: 33,
        earlySolutionClicks: 3,
        stepsSubmitted: 1,
        sessionsCount: 3,
        trendLabel: 'Cần chú ý',
        reasonSummary: 'Chưa quen vẽ hình phụ nên hay mở lời giải sớm',
      },
      '7days': {
        risk: 'yellow',
        selfTryRate: 52,
        earlySolutionClicks: 7,
        stepsSubmitted: 12,
        sessionsCount: 10,
        trendLabel: '-7% tuần này',
        reasonSummary: 'Tỷ lệ tự thử giảm ở tuần học Hình học',
      },
      '30days': {
        risk: 'yellow',
        selfTryRate: 59,
        earlySolutionClicks: 19,
        stepsSubmitted: 41,
        sessionsCount: 36,
        trendLabel: 'Cần theo dõi',
        reasonSummary: 'Làm tốt đại số nhưng lúng túng phần hình học',
      },
    },
  },
];
