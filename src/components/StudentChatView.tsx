import {
  AlertCircle,
  AlertTriangle,
  Award,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  HelpCircle,
  History,
  Loader2,
  Lock,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState, type ChangeEvent, type FormEvent} from 'react';
import {
  CHESTNUT_REWARD_PER_GOOD_STEP,
  HINT_COOLDOWN_SECONDS,
  MASCOT_CELEBRATE_IMG,
  MASCOT_IDLE_IMG,
  MAX_HINTS_PER_SESSION,
  SAMPLE_EXERCISES,
  SLOGAN_VI,
  STUCK_CHOICES,
  SUBJECT_MICRO_QUESTIONS,
  SUBJECT_OPTIONS,
  clampRiskScore,
  getRankForPoints,
  getRiskLabelVi,
  getRiskLevelFromScore,
} from '../data/demoData';
import type {
  ChatMessage,
  ChatSession,
  GradeLevel,
  MessageActionType,
  RiskLevel,
  StudentProfile,
  StuckChoiceId,
  SubjectName,
} from '../types/thinkbridge';
import {FormattedTutorText} from './FormattedTutorText';

interface StudentChatViewProps {
  student: StudentProfile;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: (subject: SubjectName) => void;
  onUpdateSession: (sessionId: string, updater: (prev: ChatSession) => ChatSession) => void;
  onRewardStudent: (payload: {
    subject: string;
    questionSummary: string;
    selfAttemptSummary: string;
    points: number;
    chestnuts: number;
    incrementSelfTryBeforeAsk: boolean;
  }) => number;
}

interface TutorApiResponse {
  reply: string;
  stepLabel: string;
  isOnRightTrack: boolean;
  shouldReviewBasics: boolean;
  isSolved: boolean;
  isDemoScript?: boolean;
  error?: string;
}

function RiskSummaryBadge({level, score}: {level: RiskLevel; score: number}) {
  if (level === 'green') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] tabular-nums">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        {getRiskLabelVi(level)} ({score}/100)
      </span>
    );
  }
  if (level === 'yellow') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] tabular-nums">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        {getRiskLabelVi(level)} ({score}/100)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] tabular-nums">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
      {getRiskLabelVi(level)} ({score}/100)
    </span>
  );
}

export function StudentChatView({
  student,
  sessions,
  activeSessionId,
  onSelectSession,
  onCreateSession,
  onUpdateSession,
  onRewardStudent,
}: StudentChatViewProps) {
  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const [inputText, setInputText] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('Cấp 2 (THCS)');
  const [gradeGuardNotice, setGradeGuardNotice] = useState<string | null>(null);
  const [pendingImage, setPendingImage] = useState<{
    base64: string;
    mimeType: string;
    name: string;
    purpose: 'problem' | 'student_work';
  } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [softNotice, setSoftNotice] = useState<string | null>(null);
  const [isDemoModeReply, setIsDemoModeReply] = useState(false);

  // Check-work helper mode when clicking "Kiểm tra bài làm" with empty input
  const [isCheckComposerFocused, setIsCheckComposerFocused] = useState(false);

  // Self-Attempt Gate local inputs
  const [selectedStuckChoice, setSelectedStuckChoice] = useState<StuckChoiceId | null>(null);
  const [gateThoughtText, setGateThoughtText] = useState('');
  const [gateError, setGateError] = useState<string | null>(null);

  // Mobile history drawer toggle
  const [showMobileHistory, setShowMobileHistory] = useState(false);

  // Live cooldown ticker
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [celebrationBanner, setCelebrationBanner] = useState<{
    points: number;
    chestnuts: number;
    message: string;
  } | null>(null);

  const [mascotImgErr, setMascotImgErr] = useState(false);
  const [celebrateImgErr, setCelebrateImgErr] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [activeSession?.messages.length, activeSession?.isGateOpen, celebrationBanner, isLoading]);

  if (!activeSession) return null;

  const riskLevel = getRiskLevelFromScore(activeSession.riskScore);
  const currentRank = getRankForPoints(student.points);

  const secondsSinceLastHint = activeSession.lastHintTimestamp
    ? Math.floor((nowMs - activeSession.lastHintTimestamp) / 1000)
    : HINT_COOLDOWN_SECONDS;
  const cooldownRemaining = Math.max(0, HINT_COOLDOWN_SECONDS - secondsSinceLastHint);

  const formatTime = () =>
    new Date().toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit'});

  const handleGradeChange = (nextGrade: GradeLevel) => {
    if (nextGrade !== 'Cấp 2 (THCS)') {
      setSelectedGrade('Cấp 2 (THCS)');
      onUpdateSession(activeSession.id, (prev) => ({
        ...prev,
        gradeLevel: 'Cấp 2 (THCS)',
        subject: 'Khoa học tự nhiên',
      }));
      setGradeGuardNotice(
        `ThinkBridge hiện đồng hành chuẩn cho học sinh Cấp 2 (THCS). Tớ đã tự động đưa về mức an toàn: Cấp 2 – Khoa học tự nhiên nhé!`,
      );
      return;
    }
    setSelectedGrade('Cấp 2 (THCS)');
    setGradeGuardNotice(null);
  };

  const handleSubjectChange = (nextSubject: SubjectName) => {
    onUpdateSession(activeSession.id, (prev) => ({
      ...prev,
      subject: nextSubject,
    }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Cậu chỉ có thể tải lên tệp ảnh (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setPendingImage({
          base64: result,
          mimeType: file.type,
          name: file.name,
          purpose: isCheckComposerFocused || activeSession.messages.length > 0 ? 'student_work' : 'problem',
        });
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const callTutorBackend = async (params: {
    sessionSnapshot: ChatSession;
    messagesToSend: ChatMessage[];
    actionMode: 'ask' | 'more_hint' | 'check_work' | 'solution';
    studentAttempt?: string;
    imageBase64?: string;
    imageMimeType?: string;
    imagePurpose?: 'problem' | 'student_work';
  }): Promise<TutorApiResponse | null> => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          messages: params.messagesToSend.map((m) => ({
            role: m.role,
            text: m.text,
            actionType: m.actionType,
            hasImage: Boolean(m.imagePreview),
          })),
          actionMode: params.actionMode,
          subject: params.sessionSnapshot.subject,
          gradeLevel: params.sessionSnapshot.gradeLevel,
          hintCount: params.sessionSnapshot.hintCount,
          wrongAttemptCount: params.sessionSnapshot.wrongAttemptCount,
          hasSelfAttempted: params.sessionSnapshot.hasSelfAttempted,
          riskColor: getRiskLevelFromScore(params.sessionSnapshot.riskScore),
          studentAttempt: params.studentAttempt,
          imageBase64: params.imageBase64,
          imageMimeType: params.imageMimeType,
          imagePurpose: params.imagePurpose,
        }),
      });

      const data = (await res.json()) as TutorApiResponse;
      if (!res.ok || data.error) {
        setErrorMsg(data.error || 'Sóc Nâu chưa kết nối được với máy chủ AI.');
        return null;
      }

      setIsDemoModeReply(Boolean(data.isDemoScript));
      return data;
    } catch {
      setErrorMsg('Kết nối mạng tạm thời gián đoạn. Cậu kiểm tra lại rồi thử gửi lại nhé!');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Start asking a new question OR submitting a normal chat / check_work message
  const handleSendMessage = async (
    customText?: string,
    overrideSubject?: SubjectName,
    explicitAction?: 'ask' | 'check_work',
  ) => {
    if (isLoading) return;
    const textToSend = (customText ?? inputText).trim();
    if (!textToSend && !pendingImage) return;

    setSoftNotice(null);
    setCelebrationBanner(null);

    const isFirstAsk = activeSession.messages.length === 0;
    const actionMode: 'ask' | 'check_work' =
      explicitAction ?? (isFirstAsk ? 'ask' : isCheckComposerFocused ? 'check_work' : 'check_work');

    const msgActionType: MessageActionType = isFirstAsk ? 'ask' : 'check_work';
    const subjectToUse = overrideSubject ?? activeSession.subject;
    const imgToSend = pendingImage;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text:
        textToSend ||
        (imgToSend?.purpose === 'student_work'
          ? 'Tớ gửi ảnh bài làm của tớ, cậu xem giúp tớ đúng hướng chưa nhé!'
          : 'Tớ gửi ảnh đề bài này, cậu gợi ý bước đầu cho tớ nhé!'),
      actionType: msgActionType,
      imagePreview: imgToSend?.base64,
      imagePurpose: imgToSend?.purpose,
      timestamp: formatTime(),
    };

    const nextTitle =
      isFirstAsk && textToSend
        ? textToSend.slice(0, 42) + (textToSend.length > 42 ? '...' : '')
        : activeSession.title;

    const updatedSnapshot: ChatSession = {
      ...activeSession,
      title: nextTitle,
      subject: subjectToUse,
      messages: [...activeSession.messages, userMsg],
      hasSelfAttempted: isFirstAsk ? activeSession.hasSelfAttempted : true,
      checkCount: isFirstAsk ? activeSession.checkCount : activeSession.checkCount + 1,
      lastHintTimestamp: isFirstAsk ? Date.now() : activeSession.lastHintTimestamp,
      updatedAt: formatTime(),
    };

    onUpdateSession(activeSession.id, () => updatedSnapshot);
    if (!customText) setInputText('');
    setPendingImage(null);
    setIsCheckComposerFocused(false);

    const data = await callTutorBackend({
      sessionSnapshot: updatedSnapshot,
      messagesToSend: updatedSnapshot.messages,
      actionMode,
      studentAttempt: !isFirstAsk ? userMsg.text : undefined,
      imageBase64: imgToSend?.base64,
      imageMimeType: imgToSend?.mimeType,
      imagePurpose: imgToSend?.purpose,
    });

    if (!data) return;

    const assistantMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: data.reply,
      actionType: msgActionType,
      stepLabel: data.stepLabel,
      isDemoScript: data.isDemoScript,
      timestamp: formatTime(),
    };

    onUpdateSession(activeSession.id, (prev) => {
      let nextScore = prev.riskScore;
      let nextWrong = prev.wrongAttemptCount;

      if (actionMode === 'check_work') {
        if (data.isOnRightTrack) {
          nextScore = clampRiskScore(prev.riskScore - 14);
        } else {
          nextWrong = prev.wrongAttemptCount + 1;
          nextScore = clampRiskScore(prev.riskScore - 4); // Still rewards trying, slightly less
        }
      }

      return {
        ...prev,
        messages: [...prev.messages, assistantMsg],
        wrongAttemptCount: nextWrong,
        riskScore: nextScore,
        lastHintTimestamp: isFirstAsk ? Date.now() : prev.lastHintTimestamp,
        updatedAt: formatTime(),
      };
    });

    if (actionMode === 'check_work' && data.isOnRightTrack) {
      const firstQuestion =
        activeSession.messages.find((m) => m.role === 'user')?.text || 'Bài tập cùng Sóc Nâu';
      const addedChestnuts = onRewardStudent({
        subject: subjectToUse,
        questionSummary: firstQuestion.slice(0, 72),
        selfAttemptSummary: userMsg.text.slice(0, 90),
        points: 15,
        chestnuts: CHESTNUT_REWARD_PER_GOOD_STEP,
        incrementSelfTryBeforeAsk: activeSession.checkCount === 0,
      });
      setCelebrationBanner({
        points: 15,
        chestnuts: addedChestnuts,
        message:
          addedChestnuts > 0
            ? `Cậu làm đúng hướng rồi! Sóc Nâu tặng cậu +${addedChestnuts} hạt dẻ và +15 điểm tư duy nhé!`
            : 'Cậu làm đúng hướng rồi! (Hạt dẻ tháng này đã đạt hạn mức tối đa, nhưng điểm tư duy vẫn tăng đều!)',
      });
    }
  };

  // Action Button 1: Gợi ý thêm (evaluates behavior FIRST before calling AI!)
  const handleMoreHintClick = async () => {
    if (activeSession.messages.length === 0 || isLoading || activeSession.isGateOpen) return;

    setSoftNotice(null);
    setCelebrationBanner(null);

    if (activeSession.hintCount >= MAX_HINTS_PER_SESSION) {
      setSoftNotice(
        `Cậu đã dùng hết ${MAX_HINTS_PER_SESSION}/${MAX_HINTS_PER_SESSION} lần gợi ý rồi. Cậu thử viết bước làm vào "Kiểm tra bài làm" hoặc bấm "Xem lời giải" nhé!`,
      );
      return;
    }

    const tooFast = cooldownRemaining > 0;
    const currentColor = getRiskLevelFromScore(activeSession.riskScore);
    const needsGate =
      (activeSession.hintCount >= 1 && !activeSession.hasSelfAttempted) ||
      tooFast ||
      currentColor !== 'green';

    // Behavior evaluation FIRST: pause and open Self-Attempt Gate without revealing any new clue
    if (needsGate) {
      const gateReason = tooFast
        ? 'too_fast'
        : !activeSession.hasSelfAttempted
          ? 'no_attempt_yet'
          : 'risk_not_green';

      const riskDelta = (tooFast ? 15 : 0) + (!activeSession.hasSelfAttempted ? 10 : 0) + 6;

      onUpdateSession(activeSession.id, (prev) => ({
        ...prev,
        isGateOpen: true,
        pendingGateAction: 'more_hint',
        gateReason,
        riskScore: clampRiskScore(prev.riskScore + riskDelta),
      }));
      setSelectedStuckChoice(null);
      setGateThoughtText('');
      setGateError(null);
      return;
    }

    await executeMoreHintCall();
  };

  const executeMoreHintCall = async () => {
    const nextHintCount = activeSession.hintCount + 1;
    const userActionMsg: ChatMessage = {
      id: `u-hint-${Date.now()}`,
      role: 'user',
      text: `Xin gợi ý thêm (lần ${nextHintCount}/${MAX_HINTS_PER_SESSION}).`,
      actionType: 'more_hint',
      timestamp: formatTime(),
    };

    const nextSnapshot: ChatSession = {
      ...activeSession,
      messages: [...activeSession.messages, userActionMsg],
      hintCount: nextHintCount,
      riskScore: clampRiskScore(activeSession.riskScore + 8),
      lastHintTimestamp: Date.now(),
      isGateOpen: false,
      pendingGateAction: null,
      gateReason: null,
      updatedAt: formatTime(),
    };

    onUpdateSession(activeSession.id, () => nextSnapshot);

    const data = await callTutorBackend({
      sessionSnapshot: nextSnapshot,
      messagesToSend: nextSnapshot.messages,
      actionMode: 'more_hint',
    });

    if (!data) return;

    const assistantMsg: ChatMessage = {
      id: `a-hint-${Date.now()}`,
      role: 'assistant',
      text: data.reply,
      actionType: 'more_hint',
      stepLabel: data.stepLabel || `Gợi ý thêm ${nextHintCount}/4`,
      isDemoScript: data.isDemoScript,
      timestamp: formatTime(),
    };

    onUpdateSession(activeSession.id, (prev) => ({
      ...prev,
      messages: [...prev.messages, assistantMsg],
      lastHintTimestamp: Date.now(),
      updatedAt: formatTime(),
    }));
  };

  // Action Button 2: Kiểm tra bài làm
  const handleCheckWorkClick = () => {
    if (activeSession.messages.length === 0 || isLoading) return;
    setSoftNotice(null);

    if (inputText.trim().length > 0 || pendingImage) {
      void handleSendMessage(undefined, undefined, 'check_work');
      return;
    }

    setIsCheckComposerFocused(true);
    setSoftNotice(
      'Cậu hãy viết bước mình đã nghĩ vào ô nhập bên dưới (hoặc chụp ảnh bài làm) rồi bấm Gửi để tớ kiểm tra nhé!',
    );
    chatInputRef.current?.focus();
  };

  // Action Button 3: Xem lời giải (locked until 4/4 hints AND self-attempt / green risk)
  const handleSolutionClick = async () => {
    if (activeSession.messages.length === 0 || isLoading || activeSession.isGateOpen) return;

    setSoftNotice(null);
    setCelebrationBanner(null);

    if (activeSession.solutionUnlocked) {
      setSoftNotice('Lời giải đầy đủ của bài này đã được mở ở phía trên rồi cậu nhé!');
      return;
    }

    // Rule G: only open after max allowed hints (4/4)
    if (activeSession.hintCount < MAX_HINTS_PER_SESSION) {
      onUpdateSession(activeSession.id, (prev) => ({
        ...prev,
        riskScore: clampRiskScore(prev.riskScore + 12),
      }));
      setSoftNotice(
        `Chưa mở được lời giải vội đâu cậu ơi! Hiện mới dùng ${activeSession.hintCount}/${MAX_HINTS_PER_SESSION} gợi ý. Cậu hãy đi hết các gợi ý từng bước hoặc thử nộp 1 bước vào "Kiểm tra bài làm" trước nhé!`,
      );
      return;
    }

    const currentColor = getRiskLevelFromScore(activeSession.riskScore);
    if (currentColor !== 'green' && !activeSession.hasSelfAttempted && activeSession.checkCount === 0) {
      // Risk is not green and hasn't self-attempted -> keep solution locked and open Gate
      onUpdateSession(activeSession.id, (prev) => ({
        ...prev,
        isGateOpen: true,
        pendingGateAction: 'solution',
        gateReason: 'risk_not_green',
        riskScore: clampRiskScore(prev.riskScore + 10),
      }));
      setSelectedStuckChoice(null);
      setGateThoughtText('');
      setGateError(null);
      return;
    }

    if (!activeSession.hasSelfAttempted) {
      onUpdateSession(activeSession.id, (prev) => ({
        ...prev,
        isGateOpen: true,
        pendingGateAction: 'solution',
        gateReason: 'early_solution',
        riskScore: clampRiskScore(prev.riskScore + 8),
      }));
      setSelectedStuckChoice(null);
      setGateThoughtText('');
      setGateError(null);
      return;
    }

    await executeSolutionCall();
  };

  const executeSolutionCall = async (attemptNote?: string) => {
    const userActionMsg: ChatMessage = {
      id: `u-sol-${Date.now()}`,
      role: 'user',
      text: attemptNote || 'Tớ đã tự thử và đi hết gợi ý rồi, cho tớ xem lời giải chi tiết để đối chiếu nhé!',
      actionType: 'solution',
      timestamp: formatTime(),
    };

    const nextSnapshot: ChatSession = {
      ...activeSession,
      messages: [...activeSession.messages, userActionMsg],
      isGateOpen: false,
      pendingGateAction: null,
      gateReason: null,
      updatedAt: formatTime(),
    };

    onUpdateSession(activeSession.id, () => nextSnapshot);

    const data = await callTutorBackend({
      sessionSnapshot: nextSnapshot,
      messagesToSend: nextSnapshot.messages,
      actionMode: 'solution',
      studentAttempt: attemptNote || 'Đã hoàn thành các bước tự thử trong phiên.',
    });

    if (!data) return;

    const assistantMsg: ChatMessage = {
      id: `a-sol-${Date.now()}`,
      role: 'assistant',
      text: data.reply,
      actionType: 'solution',
      stepLabel: data.stepLabel || 'Lời giải chi tiết (100%)',
      isDemoScript: data.isDemoScript,
      timestamp: formatTime(),
    };

    onUpdateSession(activeSession.id, (prev) => ({
      ...prev,
      messages: [...prev.messages, assistantMsg],
      solutionUnlocked: true,
      updatedAt: formatTime(),
    }));
  };

  // Submit step inside Self-Attempt Gate
  const handleGateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmed = gateThoughtText.trim();
    if (!selectedStuckChoice && trimmed.length < 3) {
      setGateError('Cậu hãy chọn 1 chỗ đang kẹt (A–D) hoặc viết ít nhất một bước nhỏ đang nghĩ nhé — không để trống nha!');
      return;
    }

    const choiceLabel = selectedStuckChoice
      ? STUCK_CHOICES.find((c) => c.id === selectedStuckChoice)?.label
      : null;

    const combinedSummary = [
      choiceLabel ? `Chỗ đang vướng (${selectedStuckChoice}): ${choiceLabel}` : '',
      trimmed ? `Bước nhỏ / câu trả lời của tớ: ${trimmed}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const gateUserMsg: ChatMessage = {
      id: `u-gate-${Date.now()}`,
      role: 'user',
      text: combinedSummary,
      actionType: 'gate_attempt',
      timestamp: formatTime(),
    };

    const pendingAction = activeSession.pendingGateAction;
    const isQualityThought = trimmed.length >= 6;

    const updatedAfterGate: ChatSession = {
      ...activeSession,
      messages: [...activeSession.messages, gateUserMsg],
      hasSelfAttempted: true,
      isGateOpen: false,
      pendingGateAction: null,
      gateReason: null,
      riskScore: clampRiskScore(activeSession.riskScore - (isQualityThought ? 14 : 10)),
      updatedAt: formatTime(),
    };

    onUpdateSession(activeSession.id, () => updatedAfterGate);

    const firstQuestion =
      activeSession.messages.find((m) => m.role === 'user')?.text || 'Bài tập cùng Sóc Nâu';
    const rewardAmount = isQualityThought ? CHESTNUT_REWARD_PER_GOOD_STEP : 2;
    const addedChestnuts = onRewardStudent({
      subject: activeSession.subject,
      questionSummary: firstQuestion.slice(0, 72),
      selfAttemptSummary: combinedSummary.slice(0, 95),
      points: isQualityThought ? 15 : 8,
      chestnuts: rewardAmount,
      incrementSelfTryBeforeAsk: !activeSession.hasSelfAttempted,
    });

    setCelebrationBanner({
      points: isQualityThought ? 15 : 8,
      chestnuts: addedChestnuts,
      message:
        addedChestnuts > 0
          ? `Tuyệt lắm! Cậu đã vượt cổng bước nhỏ (+${addedChestnuts} hạt dẻ). Tớ mở tiếp phần cậu đang cần ngay đây!`
          : 'Tuyệt lắm! Cậu đã vượt cổng bước nhỏ và giảm mức phụ thuộc AI!',
    });

    setSelectedStuckChoice(null);
    setGateThoughtText('');
    setGateError(null);

    if (pendingAction === 'solution') {
      await executeSolutionCall(combinedSummary);
    } else if (pendingAction === 'more_hint') {
      // Execute the queued hint immediately after passing the gate
      const nextHintCount = updatedAfterGate.hintCount + 1;
      const hintRequestMsg: ChatMessage = {
        id: `u-hint-after-${Date.now()}`,
        role: 'user',
        text: `Cảm ơn cậu, giờ cho tớ gợi ý thêm (lần ${nextHintCount}/${MAX_HINTS_PER_SESSION}) nhé!`,
        actionType: 'more_hint',
        timestamp: formatTime(),
      };

      const afterHintSnapshot: ChatSession = {
        ...updatedAfterGate,
        messages: [...updatedAfterGate.messages, hintRequestMsg],
        hintCount: nextHintCount,
        lastHintTimestamp: Date.now(),
        updatedAt: formatTime(),
      };

      onUpdateSession(activeSession.id, () => afterHintSnapshot);

      const data = await callTutorBackend({
        sessionSnapshot: afterHintSnapshot,
        messagesToSend: afterHintSnapshot.messages,
        actionMode: 'more_hint',
        studentAttempt: combinedSummary,
      });

      if (!data) return;

      onUpdateSession(activeSession.id, (prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: `a-hint-after-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            actionType: 'more_hint',
            stepLabel: data.stepLabel || `Gợi ý thêm ${nextHintCount}/4`,
            isDemoScript: data.isDemoScript,
            timestamp: formatTime(),
          },
        ],
        lastHintTimestamp: Date.now(),
        updatedAt: formatTime(),
      }));
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSendMessage();
  };

  const gateHeadline =
    activeSession.pendingGateAction === 'solution'
      ? 'Khoan mở lời giải nhé — mình cùng thử một bước nhỏ trước nào!'
      : activeSession.gateReason === 'too_fast'
        ? 'Cậu vừa xin gợi ý hơi nhanh rồi — dừng 1 nhịp cùng tớ thử nhé!'
        : 'Cổng tự thử: Cậu chọn chỗ đang vướng hoặc viết 1 bước nhỏ nhé!';

  const gateExplanation =
    activeSession.pendingGateAction === 'solution'
      ? 'Lời giải đầy đủ sẽ mở ngay sau khi cậu tự đánh dấu chỗ đang kẹt hoặc ghi lại một suy nghĩ ngắn của mình.'
      : 'Để không bị quên cách tự làm bài, cậu chỉ cần chọn 1 ý bên dưới hoặc viết nháp vài chữ rồi bấm "Gửi bước nhỏ" là được nhận gợi ý tiếp ngay.';

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-4">
      {/* Top Student Status Strip */}
      <div className="bg-white rounded-2xl border border-[#CBE0F0] px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#0369A1]">
            <span>{SLOGAN_VI}</span>
            {isDemoModeReply && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C2410C]">Kịch bản mẫu (chưa gắn khóa AI)</span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#355A7A]">
            <span className="font-bold text-[#0C3559]">{student.name}</span>
            <span aria-hidden="true">·</span>
            <span>Hạng {currentRank}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#0369A1] tabular-nums">
              {student.points} điểm
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-[#C2410C] tabular-nums">
              {student.chestnuts} hạt dẻ (tháng: {student.monthlyChestnutsEarned}/{student.monthlyChestnutCap})
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3">
          <RiskSummaryBadge level={riskLevel} score={activeSession.riskScore} />
          <button
            type="button"
            onClick={() => setShowMobileHistory((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0369A1] bg-[#EDF6FC] border border-[#CBE0F0] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <History className="w-3.5 h-3.5" />
            Lịch sử ({sessions.length})
          </button>
        </div>
      </div>

      {/* Main Layout: Conversation History Sidebar + Focused Chat Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Conversation History Sidebar */}
        <aside
          className={`lg:col-span-3 bg-white rounded-2xl border border-[#CBE0F0] p-4 space-y-3 ${
            showMobileHistory ? 'block' : 'hidden lg:block'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onCreateSession(activeSession.subject);
              setShowMobileHistory(false);
              setSoftNotice(null);
              setCelebrationBanner(null);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#0369A1] hover:bg-[#075985] rounded-xl transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            Cuộc trò chuyện mới
          </button>

          <div className="pt-1 space-y-1.5 max-h-[460px] overflow-y-auto">
            <p className="text-xs font-semibold text-[#476E8E] px-1">
              Lịch sử buổi hỏi bài ({sessions.length})
            </p>
            {sessions.map((sess) => {
              const isActive = sess.id === activeSession.id;
              const sessColor = getRiskLevelFromScore(sess.riskScore);
              return (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => {
                    onSelectSession(sess.id);
                    setShowMobileHistory(false);
                    setSoftNotice(null);
                    setCelebrationBanner(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                    isActive
                      ? 'bg-[#EDF6FC] border-[#0284C7]'
                      : 'bg-white border-transparent hover:bg-[#F7FBFE] hover:border-[#CBE0F0]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#0C3559] truncate">
                    {sess.title}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#476E8E] font-mono tabular-nums">
                    <span className="truncate font-sans">
                      {sess.subject} · {sess.hintCount}/{MAX_HINTS_PER_SESSION} gợi ý
                    </span>
                    <span
                      className={
                        sessColor === 'green'
                          ? 'text-[#059669] font-semibold font-sans'
                          : sessColor === 'yellow'
                            ? 'text-[#D97706] font-semibold font-sans'
                            : 'text-[#DC2626] font-semibold font-sans'
                      }
                    >
                      {sess.isGateOpen
                        ? 'Đang mở cổng'
                        : sessColor === 'green'
                          ? 'Xanh'
                          : sessColor === 'yellow'
                            ? 'Vàng'
                            : 'Đỏ'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Focused Chat Workspace */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-[#CBE0F0] overflow-hidden flex flex-col">
          {/* Step A: Grade & Subject Selection + Session Status Bar */}
          <div className="px-4 sm:px-5 py-3.5 bg-[#EDF6FC] border-b border-[#CBE0F0] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#CBE0F0] bg-white shrink-0 flex items-center justify-center">
                  {!mascotImgErr ? (
                    <img
                      src={MASCOT_IDLE_IMG}
                      alt="Sóc Nâu bạn học ThinkBridge"
                      referrerPolicy="no-referrer"
                      onError={() => setMascotImgErr(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Sparkles className="w-5 h-5 text-[#0369A1]" />
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="text-base font-bold text-[#0C3559] truncate">
                    Sóc Nâu · {activeSession.gradeLevel} · Môn {activeSession.subject}
                  </h1>
                  <p className="text-xs text-[#476E8E] font-mono tabular-nums">
                    Gợi ý đã dùng: {activeSession.hintCount}/{MAX_HINTS_PER_SESSION} · Đã nộp kiểm tra:{' '}
                    {activeSession.checkCount} lần
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Chọn cấp học"
                  value={selectedGrade}
                  onChange={(e) => handleGradeChange(e.target.value as GradeLevel)}
                  className="h-9 px-2.5 rounded-lg border border-[#CBE0F0] bg-white text-xs font-semibold text-[#0C3559] cursor-pointer"
                >
                  <option value="Cấp 2 (THCS)">Cấp 2 (THCS)</option>
                  <option value="Cấp 1 (Tiểu học)">Cấp 1 (Tiểu học)</option>
                  <option value="Cấp 3 (THPT)">Cấp 3 (THPT)</option>
                </select>

                <select
                  aria-label="Chọn môn học"
                  value={activeSession.subject}
                  onChange={(e) => handleSubjectChange(e.target.value as SubjectName)}
                  disabled={activeSession.messages.length > 0}
                  className="h-9 px-2.5 rounded-lg border border-[#CBE0F0] bg-white text-xs font-semibold text-[#0C3559] cursor-pointer disabled:opacity-75"
                >
                  {SUBJECT_OPTIONS.map((subj) => (
                    <option key={subj} value={subj}>
                      Môn {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {gradeGuardNotice && (
              <p className="text-xs font-medium text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] rounded-lg px-3 py-2">
                {gradeGuardNotice}
              </p>
            )}
          </div>

          {/* Messages Area */}
          <div className="p-4 sm:p-6 min-h-[360px] max-h-[500px] overflow-y-auto space-y-4 bg-[#F7FBFE]">
            {activeSession.messages.length === 0 ? (
              <div className="py-3 space-y-5">
                <div className="flex flex-col sm:flex-row items-center gap-4 max-w-2xl mx-auto bg-white p-5 rounded-xl border border-[#CBE0F0]">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#CBE0F0] bg-[#EDF6FC] shrink-0">
                    {!mascotImgErr ? (
                      <img
                        src={MASCOT_IDLE_IMG}
                        alt="Sóc Nâu chào cậu"
                        referrerPolicy="no-referrer"
                        onError={() => setMascotImgErr(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#0369A1]">
                        <Award className="w-9 h-9" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5 text-center sm:text-left">
                    <h2 className="text-lg font-bold text-[#0C3559]">
                      Chào cậu, hôm nay tụi mình cùng giải môn {activeSession.subject} nhé!
                    </h2>
                    <p className="text-sm text-[#355A7A] leading-relaxed">
                      Cậu chọn đúng cấp học và môn ở trên rồi gửi đề bài (hoặc ảnh bài làm) bên dưới. Tớ chỉ gợi ý bước đầu khoảng 30–40% để cậu tự nghĩ tiếp nhé!
                    </p>
                  </div>
                </div>

                <div className="max-w-2xl mx-auto space-y-2">
                  <p className="text-xs font-semibold text-[#476E8E]">
                    Hoặc bấm chọn nhanh 1 bài mẫu Cấp 2 để thử ngay quy trình:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SAMPLE_EXERCISES.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => void handleSendMessage(ex.prompt, ex.subject, 'ask')}
                        className="text-left p-3.5 rounded-xl bg-white border border-[#CBE0F0] hover:border-[#0284C7] hover:bg-[#EDF6FC]/60 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-[#0369A1]">{ex.subject}</div>
                        <div className="text-sm font-semibold text-[#0C3559] mt-0.5 truncate">
                          {ex.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {activeSession.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3.5 space-y-2 ${
                        msg.role === 'user'
                          ? msg.actionType === 'gate_attempt' || msg.actionType === 'check_work'
                            ? 'bg-[#0B4F8A] text-white'
                            : 'bg-[#0369A1] text-white'
                          : 'bg-white text-[#0C3559] border border-[#CBE0F0]'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between gap-4 text-xs ${
                          msg.role === 'user' ? 'text-sky-100' : 'text-[#476E8E]'
                        }`}
                      >
                        <span className="font-semibold">
                          {msg.role === 'user'
                            ? msg.actionType === 'check_work'
                              ? 'Bài làm cậu nộp kiểm tra'
                              : msg.actionType === 'gate_attempt'
                                ? 'Bước nhỏ vượt cổng'
                                : msg.actionType === 'more_hint'
                                  ? 'Xin thêm gợi ý'
                                  : msg.actionType === 'solution'
                                    ? 'Xin xem lời giải'
                                    : 'Cậu hỏi bài'
                            : `Sóc Nâu · ${msg.stepLabel || 'Gợi ý từng bước'}`}
                        </span>
                        <span className="font-mono tabular-nums">{msg.timestamp}</span>
                      </div>

                      {msg.imagePreview && (
                        <div className="rounded-xl overflow-hidden border border-white/25 max-w-xs space-y-1 bg-white p-1">
                          <img
                            src={msg.imagePreview}
                            alt={
                              msg.imagePurpose === 'student_work'
                                ? 'Ảnh bài làm của học sinh'
                                : 'Ảnh đề bài tập'
                            }
                            referrerPolicy="no-referrer"
                            className="w-full max-h-48 object-contain rounded-lg"
                          />
                          <div className="text-[11px] font-medium text-[#355A7A] px-1">
                            {msg.imagePurpose === 'student_work' ? 'Ảnh bài làm của cậu' : 'Ảnh đề bài'}
                          </div>
                        </div>
                      )}

                      <FormattedTutorText text={msg.text} />
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-[#CBE0F0] rounded-2xl px-4 py-3 flex items-center gap-2.5 text-sm text-[#355A7A]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#0369A1]" />
                      <span>Sóc Nâu đang xem kỹ bài của cậu...</span>
                    </div>
                  </div>
                )}

                {/* Self-Attempt Gate (Part 4): warm, separate card, locks hint & solution buttons */}
                {activeSession.isGateOpen && (
                  <div className="bg-[#FFF7ED] border border-[#FDBA74] rounded-2xl p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-[#9A3412]">{gateHeadline}</h3>
                        <p className="text-sm text-[#7C2D12] leading-relaxed">{gateExplanation}</p>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white border border-[#FED7AA] space-y-1">
                      <div className="text-xs font-semibold text-[#C2410C]">
                        Câu hỏi nhỏ gợi mở ({activeSession.subject}):
                      </div>
                      <p className="text-sm font-medium text-[#0C3559]">
                        {SUBJECT_MICRO_QUESTIONS[activeSession.subject]}
                      </p>
                    </div>

                    <form onSubmit={handleGateSubmit} className="space-y-3">
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-[#7C2D12]">
                          1. Cậu đang kẹt ở đâu nhất? (chọn 1 ý hoặc viết xuống dưới)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {STUCK_CHOICES.map((choice) => {
                            const active = selectedStuckChoice === choice.id;
                            return (
                              <button
                                key={choice.id}
                                type="button"
                                onClick={() => {
                                  setSelectedStuckChoice(active ? null : choice.id);
                                  setGateError(null);
                                }}
                                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                                    : 'bg-white text-[#0C3559] border-[#FDBA74] hover:bg-[#FFEDD5]'
                                }`}
                              >
                                <span className="font-mono font-bold mr-1.5">{choice.id}.</span>
                                {choice.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="gate-thought-input"
                          className="block text-xs font-semibold text-[#7C2D12]"
                        >
                          2. Hoặc viết câu trả lời ngắn / một bước cậu đang nghĩ:
                        </label>
                        <textarea
                          id="gate-thought-input"
                          rows={2}
                          value={gateThoughtText}
                          onChange={(e) => {
                            setGateThoughtText(e.target.value);
                            setGateError(null);
                          }}
                          placeholder="Ví dụ: Tớ nghĩ bước đầu nên chuyển +5 sang vế phải, hoặc tớ chưa nhớ công thức..."
                          className="w-full rounded-xl border border-[#FDBA74] bg-white px-3.5 py-2.5 text-sm text-[#0C3559] placeholder:text-[#7A9BB5] focus:outline-2 focus:outline-[#EA580C]"
                        />
                      </div>

                      {gateError && (
                        <p className="text-xs font-semibold text-[#DC2626]">{gateError}</p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs text-[#9A3412]">
                          Nút Gợi ý thêm &amp; Xem lời giải tạm khóa cho đến khi cậu gửi bước nhỏ.
                        </span>
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                        >
                          Gửi bước nhỏ
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {celebrationBanner && (
                  <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#FED7AA] bg-white shrink-0">
                      {!celebrateImgErr ? (
                        <img
                          src={MASCOT_CELEBRATE_IMG}
                          alt="Sóc Nâu chúc mừng"
                          referrerPolicy="no-referrer"
                          onError={() => setCelebrateImgErr(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#EA580C]">
                          <Award className="w-7 h-7" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <div className="text-sm font-bold text-[#9A3412]">
                        Sóc Nâu vỗ tay khen cậu! +{celebrationBanner.points} điểm · +
                        {celebrationBanner.chestnuts} hạt dẻ
                      </div>
                      <p className="text-sm text-[#7C2D12] mt-0.5">{celebrationBanner.message}</p>
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {softNotice && (
            <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0] text-[#0C3559] text-xs sm:text-sm">
              {softNotice}
            </div>
          )}

          {errorMsg && (
            <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Input & 3 Action Buttons */}
          <div className="p-4 sm:p-5 bg-white border-t border-[#CBE0F0] space-y-3 mt-2">
            {pendingImage && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2.5 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0]">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={pendingImage.base64}
                    alt="Ảnh đính kèm"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-lg object-cover border border-[#CBE0F0]"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0C3559] truncate">
                      {pendingImage.name}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPendingImage((p) => (p ? {...p, purpose: 'problem'} : p))
                        }
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                          pendingImage.purpose === 'problem'
                            ? 'bg-[#0369A1] text-white'
                            : 'bg-white text-[#355A7A] border border-[#CBE0F0]'
                        }`}
                      >
                        Ảnh đề bài
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingImage((p) => (p ? {...p, purpose: 'student_work'} : p))
                        }
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                          pendingImage.purpose === 'student_work'
                            ? 'bg-[#EA580C] text-white'
                            : 'bg-white text-[#355A7A] border border-[#CBE0F0]'
                        }`}
                      >
                        Ảnh bài làm của tớ
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingImage(null)}
                  aria-label="Gỡ ảnh"
                  className="p-1.5 rounded-lg text-[#476E8E] hover:bg-white cursor-pointer self-end sm:self-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="flex items-end gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Gửi ảnh đề bài hoặc ảnh bài làm"
                aria-label="Gửi ảnh đề bài hoặc ảnh bài làm"
                className="w-11 h-11 rounded-xl border border-[#CBE0F0] bg-[#EDF6FC] hover:bg-[#DCEEFB] text-[#0369A1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <Camera className="w-5 h-5" />
              </button>

              <input
                ref={chatInputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  activeSession.messages.length === 0
                    ? `Nhập câu hỏi môn ${activeSession.subject} hoặc gửi ảnh đề bài...`
                    : isCheckComposerFocused
                      ? 'Viết bước bài làm của cậu vào đây để tớ kiểm tra hướng nhé...'
                      : 'Trả lời câu hỏi của Sóc Nâu hoặc viết bước cậu đang nghĩ...'
                }
                className="flex-1 min-w-0 h-11 px-4 rounded-xl border border-[#CBE0F0] bg-[#F8FBFE] text-sm text-[#0C3559] placeholder:text-[#6A8DA9] focus:outline-2 focus:outline-[#0284C7]"
              />

              <button
                type="submit"
                disabled={isLoading || (!inputText.trim() && !pendingImage)}
                className="h-11 px-5 rounded-xl bg-[#0369A1] hover:bg-[#075985] text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {activeSession.messages.length === 0 ? 'Hỏi bài' : 'Gửi'}
                </span>
              </button>
            </form>

            {/* Three Action Buttons After AI Replies */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {!activeSession.isGateOpen ? (
                  <>
                    <button
                      type="button"
                      disabled={activeSession.messages.length === 0 || isLoading}
                      onClick={() => void handleMoreHintClick()}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#CBE0F0] bg-[#EDF6FC] text-[#0369A1] hover:bg-[#DCEEFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 font-mono tabular-nums"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span className="font-sans">
                        Gợi ý thêm ({activeSession.hintCount}/{MAX_HINTS_PER_SESSION})
                      </span>
                      {cooldownRemaining > 0 && activeSession.messages.length > 0 && (
                        <span className="text-[11px] text-[#C2410C] font-sans">
                          · {cooldownRemaining}s
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={activeSession.messages.length === 0 || isLoading}
                      onClick={handleCheckWorkClick}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#CBE0F0] bg-white text-[#0C3559] hover:bg-[#EDF6FC] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
                    >
                      <ClipboardCheck className="w-4 h-4 text-[#059669]" />
                      Kiểm tra bài làm
                    </button>

                    <button
                      type="button"
                      disabled={activeSession.messages.length === 0 || isLoading}
                      onClick={() => void handleSolutionClick()}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                        activeSession.hintCount >= MAX_HINTS_PER_SESSION
                          ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white'
                          : 'bg-[#F8FBFE] border border-[#CBE0F0] text-[#476E8E] hover:bg-[#EDF6FC]'
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      {activeSession.solutionUnlocked
                        ? 'Đã mở lời giải'
                        : activeSession.hintCount >= MAX_HINTS_PER_SESSION
                          ? 'Xem lời giải'
                          : `Xem lời giải (sau ${MAX_HINTS_PER_SESSION} gợi ý)`}
                    </button>
                  </>
                ) : (
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] px-3 py-2 rounded-xl">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Đang mở Cổng tự thử — gửi bước nhỏ ở khung phía trên để mở lại các nút nhé!
                    </span>
                  </div>
                )}
              </div>

              {cooldownRemaining > 0 && activeSession.messages.length > 0 && !activeSession.isGateOpen && (
                <span className="inline-flex items-center gap-1 text-xs text-[#476E8E] font-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#0369A1]" />
                  Đọc gợi ý {cooldownRemaining}s trước khi xin tiếp
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
