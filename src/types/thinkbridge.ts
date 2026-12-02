export type UserRole = 'student' | 'teacher' | null;

export type StudentTab = 'chat' | 'journal' | 'rewards';

export type RankTier = 'Đồng' | 'Bạc' | 'Vàng' | 'Bạch kim';

export type RiskLevel = 'green' | 'yellow' | 'red';

export type DateRangeFilter = 'today' | '7days' | '30days';

export type GradeLevel = 'Cấp 1 (Tiểu học)' | 'Cấp 2 (THCS)' | 'Cấp 3 (THPT)';

export type SubjectName =
  | 'Toán'
  | 'Khoa học tự nhiên'
  | 'Ngữ văn'
  | 'Lịch sử'
  | 'Địa lý'
  | 'GDCD'
  | 'Tiếng Anh';

export type MessageActionType =
  | 'ask'
  | 'more_hint'
  | 'check_work'
  | 'solution'
  | 'gate_attempt'
  | 'normal';

export type GatePendingAction = 'more_hint' | 'solution' | null;

export type GateReason = 'no_attempt_yet' | 'too_fast' | 'risk_not_green' | 'early_solution' | null;

export type StuckChoiceId = 'A' | 'B' | 'C' | 'D';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actionType: MessageActionType;
  stepLabel?: string;
  imagePreview?: string;
  imagePurpose?: 'problem' | 'student_work';
  isDemoScript?: boolean;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  title: string;
  gradeLevel: 'Cấp 2 (THCS)';
  subject: SubjectName;
  messages: ChatMessage[];
  hintCount: number;
  checkCount: number;
  wrongAttemptCount: number;
  hasSelfAttempted: boolean;
  isGateOpen: boolean;
  pendingGateAction: GatePendingAction;
  gateReason: GateReason;
  solutionUnlocked: boolean;
  riskScore: number;
  lastHintTimestamp: number | null;
  updatedAt: string;
}

export interface ThinkingJournalEntry {
  id: string;
  subject: string;
  questionSummary: string;
  selfAttemptSummary: string;
  pointsEarned: number;
  chestnutsEarned: number;
  dateLabel: string;
}

export interface StudentProfile {
  name: string;
  className: string;
  points: number;
  chestnuts: number;
  monthlyChestnutsEarned: number;
  monthlyChestnutCap: number;
  selfTryBeforeAsk: number;
  proactiveRate: number;
  stepsSubmitted: number;
  weeklyGoalTarget: number;
  weeklyGoalTitle: string;
}

export interface ClassLeaderboardEntry {
  id: string;
  name: string;
  className: string;
  points: number;
  proactiveRate: number;
  isCurrentUser?: boolean;
}

export interface RewardItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: string;
  iconKey: 'notebook' | 'pen' | 'sticker' | 'pass' | 'badge' | 'bottle';
}

export interface RedeemedReward {
  id: string;
  rewardId: string;
  name: string;
  cost: number;
  redeemedAt: string;
}

export interface StudentDateSnapshot {
  risk: RiskLevel;
  selfTryRate: number;
  earlySolutionClicks: number;
  stepsSubmitted: number;
  sessionsCount: number;
  trendLabel: string;
  reasonSummary: string;
}

export interface DemoClassStudent {
  id: string;
  name: string;
  className: string;
  recentTopic: string;
  snapshots: Record<DateRangeFilter, StudentDateSnapshot>;
}

export interface TeacherInterventionNote {
  studentId: string;
  note: string;
  updatedAt: string;
}

export interface ThinkBridgeState {
  student: StudentProfile;
  chatSessions: ChatSession[];
  activeSessionId: string;
  journalEntries: ThinkingJournalEntry[];
  redeemedRewards: RedeemedReward[];
  teacherNotes: Record<string, TeacherInterventionNote>;
}
