import {useEffect, useState} from 'react';
import {DemoLoginModal} from './components/DemoLoginModal';
import {Header} from './components/Header';
import {HomeLanding} from './components/HomeLanding';
import {MobileBottomNav} from './components/MobileBottomNav';
import {RankAndRewardsView} from './components/RankAndRewardsView';
import {StudentChatView} from './components/StudentChatView';
import {TeacherDashboardView} from './components/TeacherDashboardView';
import {ThinkingJournalView} from './components/ThinkingJournalView';
import {createFreshChatSession} from './data/demoData';
import type {
  ChatSession,
  RewardItem,
  StudentTab,
  SubjectName,
  ThinkBridgeState,
  UserRole,
} from './types/thinkbridge';
import {
  loadThinkBridgeState,
  resetThinkBridgeState,
  saveThinkBridgeState,
} from './utils/storage';

export default function App() {
  const [role, setRole] = useState<UserRole>(null);
  const [studentTab, setStudentTab] = useState<StudentTab>('chat');
  const [isDemoLoginOpen, setIsDemoLoginOpen] = useState(false);
  const [appState, setAppState] = useState<ThinkBridgeState>(() => loadThinkBridgeState());

  useEffect(() => {
    saveThinkBridgeState(appState);
  }, [appState]);

  const handleSelectRole = (nextRole: 'student' | 'teacher') => {
    setRole(nextRole);
    if (nextRole === 'student') {
      setStudentTab('chat');
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSelectSession = (sessionId: string) => {
    setAppState((prev) => ({
      ...prev,
      activeSessionId: sessionId,
    }));
  };

  const handleCreateSession = (subject: SubjectName) => {
    const newSession = createFreshChatSession(subject);
    setAppState((prev) => ({
      ...prev,
      chatSessions: [newSession, ...prev.chatSessions],
      activeSessionId: newSession.id,
    }));
  };

  const handleUpdateSession = (
    sessionId: string,
    updater: (prev: ChatSession) => ChatSession,
  ) => {
    setAppState((prev) => ({
      ...prev,
      chatSessions: prev.chatSessions.map((sess) =>
        sess.id === sessionId ? updater(sess) : sess,
      ),
    }));
  };

  const handleRewardStudent = (payload: {
    subject: string;
    questionSummary: string;
    selfAttemptSummary: string;
    points: number;
    chestnuts: number;
    incrementSelfTryBeforeAsk: boolean;
  }): number => {
    const remainingCap = Math.max(
      0,
      appState.student.monthlyChestnutCap - appState.student.monthlyChestnutsEarned,
    );
    const actualChestnuts = Math.min(payload.chestnuts, remainingCap);

    setAppState((prev) => {
      const capLeft = Math.max(
        0,
        prev.student.monthlyChestnutCap - prev.student.monthlyChestnutsEarned,
      );
      const awarded = Math.min(payload.chestnuts, capLeft);
      const nextSteps = prev.student.stepsSubmitted + 1;
      const nextSelfTry = payload.incrementSelfTryBeforeAsk
        ? prev.student.selfTryBeforeAsk + 1
        : prev.student.selfTryBeforeAsk;
      const nextRate = Math.min(99, prev.student.proactiveRate + 1);

      return {
        ...prev,
        student: {
          ...prev.student,
          points: prev.student.points + payload.points,
          chestnuts: prev.student.chestnuts + awarded,
          monthlyChestnutsEarned: prev.student.monthlyChestnutsEarned + awarded,
          stepsSubmitted: nextSteps,
          selfTryBeforeAsk: nextSelfTry,
          proactiveRate: nextRate,
        },
        journalEntries: [
          {
            id: `j-${Date.now()}`,
            subject: payload.subject,
            questionSummary: payload.questionSummary,
            selfAttemptSummary: payload.selfAttemptSummary,
            pointsEarned: payload.points,
            chestnutsEarned: awarded,
            dateLabel: 'Vừa xong',
          },
          ...prev.journalEntries,
        ],
      };
    });

    return actualChestnuts;
  };

  const handleUpdateWeeklyGoal = (target: number) => {
    setAppState((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        weeklyGoalTarget: target,
      },
    }));
  };

  const handleRedeemReward = (item: RewardItem): boolean => {
    if (appState.student.chestnuts < item.cost) {
      return false;
    }
    setAppState((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        chestnuts: prev.student.chestnuts - item.cost,
      },
      redeemedRewards: [
        {
          id: `red-${Date.now()}`,
          rewardId: item.id,
          name: item.name,
          cost: item.cost,
          redeemedAt: 'Vừa đổi xong',
        },
        ...prev.redeemedRewards,
      ],
    }));
    return true;
  };

  const handleSaveTeacherNote = (studentId: string, note: string) => {
    const nowLabel = `Hôm nay · ${new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    setAppState((prev) => ({
      ...prev,
      teacherNotes: {
        ...prev.teacherNotes,
        [studentId]: {
          studentId,
          note,
          updatedAt: nowLabel,
        },
      },
    }));
  };

  const handleResetDemo = () => {
    const fresh = resetThinkBridgeState();
    setAppState(fresh);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EDF6FC] text-[#0C3559]">
      <Header
        role={role}
        studentTab={studentTab}
        onGoHome={() => {
          setRole(null);
          window.scrollTo({top: 0, behavior: 'smooth'});
        }}
        onSelectStudentTab={(tab) => {
          setStudentTab(tab);
          window.scrollTo({top: 0, behavior: 'smooth'});
        }}
        onOpenDemoLogin={() => setIsDemoLoginOpen(true)}
        onSelectRole={handleSelectRole}
      />

      <div className={`flex-1 ${role === 'student' ? 'pb-16 md:pb-6' : 'pb-8'}`}>
        {role === null && <HomeLanding onSelectRole={handleSelectRole} />}

        {role === 'student' && studentTab === 'chat' && (
          <StudentChatView
            student={appState.student}
            sessions={appState.chatSessions}
            activeSessionId={appState.activeSessionId}
            onSelectSession={handleSelectSession}
            onCreateSession={handleCreateSession}
            onUpdateSession={handleUpdateSession}
            onRewardStudent={handleRewardStudent}
          />
        )}

        {role === 'student' && studentTab === 'journal' && (
          <ThinkingJournalView
            student={appState.student}
            entries={appState.journalEntries}
            onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
            onGoToChat={() => setStudentTab('chat')}
          />
        )}

        {role === 'student' && studentTab === 'rewards' && (
          <RankAndRewardsView
            student={appState.student}
            redeemedRewards={appState.redeemedRewards}
            onRedeemReward={handleRedeemReward}
          />
        )}

        {role === 'teacher' && (
          <TeacherDashboardView
            teacherNotes={appState.teacherNotes}
            studentChatSessions={appState.chatSessions}
            onSaveNote={handleSaveTeacherNote}
          />
        )}
      </div>

      {role === 'student' && (
        <MobileBottomNav
          activeTab={studentTab}
          onSelectTab={(tab) => {
            setStudentTab(tab);
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
        />
      )}

      <footer className="border-t border-[#CBE0F0] bg-white/80 py-4 px-4 sm:px-6 text-center text-xs text-[#476E8E]">
        ThinkBridge · Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án
      </footer>

      <DemoLoginModal
        isOpen={isDemoLoginOpen}
        currentRole={role}
        onClose={() => setIsDemoLoginOpen(false)}
        onSelectRole={handleSelectRole}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}
