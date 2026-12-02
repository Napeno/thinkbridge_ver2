import {BookOpenCheck, CheckCircle2, HeartHandshake, Target} from 'lucide-react';
import {useState} from 'react';
import {MASCOT_IDLE_IMG} from '../data/demoData';
import type {StudentProfile, ThinkingJournalEntry} from '../types/thinkbridge';

interface ThinkingJournalViewProps {
  student: StudentProfile;
  entries: ThinkingJournalEntry[];
  onUpdateWeeklyGoal: (target: number) => void;
  onGoToChat: () => void;
}

export function ThinkingJournalView({
  student,
  entries,
  onUpdateWeeklyGoal,
  onGoToChat,
}: ThinkingJournalViewProps) {
  const [imgErr, setImgErr] = useState(false);

  const goalProgressPct = Math.min(
    100,
    Math.round((student.stepsSubmitted / Math.max(1, student.weeklyGoalTarget)) * 100),
  );
  const stepsRemaining = Math.max(0, student.weeklyGoalTarget - student.stepsSubmitted);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0369A1]">Tuần học tập hiện tại · {student.className}</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C3559] mt-1">
              Nhật ký tư duy của {student.name}
            </h1>
            <p className="text-sm text-[#355A7A] mt-1">
              Mỗi lần bạn tự nghĩ trước khi xem đáp án đều là một bước tiến đáng tự hào.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToChat}
            className="px-4 py-2.5 text-sm font-bold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Hỏi thêm bài mới
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0]">
            <div className="text-sm font-semibold text-[#355A7A]">Tự thử trước khi hỏi</div>
            <div className="text-3xl font-extrabold text-[#0369A1] font-mono tabular-nums mt-2">
              {student.selfTryBeforeAsk} <span className="text-base font-sans font-semibold">lần</span>
            </div>
            <p className="text-xs text-[#476E8E] mt-2">
              Bạn giữ thói quen tự nháp rất đều trong tuần này.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0]">
            <div className="text-sm font-semibold text-[#355A7A]">Tỷ lệ chủ động</div>
            <div className="text-3xl font-extrabold text-[#059669] font-mono tabular-nums mt-2">
              {student.proactiveRate}%
            </div>
            <p className="text-xs text-[#476E8E] mt-2">
              Vượt mức khuyến khích 75% của lớp. Tuyệt lắm!
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[#FFF7ED] border border-[#FED7AA]">
            <div className="text-sm font-semibold text-[#7C2D12]">Số bước làm đã gửi</div>
            <div className="text-3xl font-extrabold text-[#C2410C] font-mono tabular-nums mt-2">
              {student.stepsSubmitted} <span className="text-base font-sans font-semibold">bước</span>
            </div>
            <p className="text-xs text-[#9A3412] mt-2">
              Mỗi bước viết ra giúp bộ não nhớ bài lâu hơn.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 rounded-xl bg-[#F7FBFE] border border-[#CBE0F0] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0369A1] text-white flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0C3559]">Mục tiêu tuần này</h2>
                <p className="text-sm text-[#355A7A]">
                  Gửi ít nhất {student.weeklyGoalTarget} bước tự làm trước khi mở đáp án
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-white border border-[#CBE0F0] rounded-lg self-start sm:self-auto">
              {[25, 35, 45].map((targetVal) => (
                <button
                  key={targetVal}
                  type="button"
                  onClick={() => onUpdateWeeklyGoal(targetVal)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer font-mono tabular-nums ${
                    student.weeklyGoalTarget === targetVal
                      ? 'bg-[#0369A1] text-white'
                      : 'text-[#355A7A] hover:bg-[#EDF6FC]'
                  }`}
                >
                  {targetVal} bước
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#0C3559] tabular-nums">
              <span>
                Tiến độ: {student.stepsSubmitted}/{student.weeklyGoalTarget} bước
              </span>
              <span className="font-mono text-[#0369A1]">{goalProgressPct}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#DCEEFB] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
                style={{width: `${goalProgressPct}%`}}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#CBE0F0] bg-white shrink-0 flex items-center justify-center">
              {!imgErr ? (
                <img
                  src={MASCOT_IDLE_IMG}
                  alt="Sóc Nâu động viên"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <HeartHandshake className="w-5 h-5 text-[#EA580C]" />
              )}
            </div>
            <p className="text-sm text-[#0C3559] font-medium">
              {stepsRemaining === 0 ? (
                <span className="inline-flex items-center gap-1.5 text-[#059669] font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Chúc mừng bạn đã hoàn thành mục tiêu tuần! Hãy tiếp tục giữ nhịp học vui vẻ nhé.
                </span>
              ) : (
                `Sóc Nâu nhắn nhỏ: Chỉ còn ${stepsRemaining} bước tự làm nữa là bạn chạm mục tiêu tuần rồi. Bạn làm tốt lắm!`
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BookOpenCheck className="w-5 h-5 text-[#0369A1]" />
            <h2 className="text-lg font-bold text-[#0C3559]">Các bước tự thử gần đây</h2>
          </div>
          <span className="text-xs text-[#476E8E] font-mono tabular-nums">
            {entries.length} ghi nhận
          </span>
        </div>

        <div className="divide-y divide-[#E2EFF8]">
          {entries.map((entry) => (
            <div key={entry.id} className="py-4 first:pt-2 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs text-[#476E8E]">
                  <span className="font-semibold text-[#0369A1]">{entry.subject}</span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>{entry.dateLabel}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-[#0C3559]">
                  {entry.questionSummary}
                </div>
                <p className="text-sm text-[#355A7A]">
                  Bước đã tự viết: “{entry.selfAttemptSummary}”
                </p>
              </div>
              <div className="text-xs font-mono font-semibold text-[#C2410C] whitespace-nowrap shrink-0 tabular-nums">
                +{entry.pointsEarned} điểm · +{entry.chestnutsEarned} hạt dẻ
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
