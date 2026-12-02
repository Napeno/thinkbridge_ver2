import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileEdit,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {useMemo, useState, type FormEvent} from 'react';
import {DEMO_CLASS_STUDENTS, getRiskLevelFromScore} from '../data/demoData';
import type {
  ChatSession,
  DateRangeFilter,
  RiskLevel,
  TeacherInterventionNote,
} from '../types/thinkbridge';

interface TeacherDashboardViewProps {
  teacherNotes: Record<string, TeacherInterventionNote>;
  studentChatSessions: ChatSession[];
  onSaveNote: (studentId: string, note: string) => void;
}

const DATE_LABELS: Record<DateRangeFilter, string> = {
  today: 'Hôm nay',
  '7days': '7 ngày qua',
  '30days': '30 ngày qua',
};

const QUICK_NOTE_TEMPLATES = [
  'Nhắc nhẹ em viết 1 dòng ý tưởng đầu tiên trước khi bấm xem lời giải.',
  'Khen ngợi em duy trì thói quen tự thử tốt trong tuần.',
  'Hẹn 5 phút cuối giờ cùng em tách bài tập thành các bước nhỏ.',
];

function RiskBadge({risk}: {risk: RiskLevel}) {
  if (risk === 'green') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Xanh · Chủ động tốt
      </span>
    );
  }
  if (risk === 'yellow') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706]">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        Vàng · Cần nhắc nhẹ
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626]">
      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
      Đỏ · Cần quan tâm
    </span>
  );
}

export function TeacherDashboardView({
  teacherNotes,
  studentChatSessions,
  onSaveNote,
}: TeacherDashboardViewProps) {
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('today');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('stu-6');
  const [draftNote, setDraftNote] = useState<string>(
    teacherNotes['stu-6']?.note || '',
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Reflect Minh Anh's live chat session risk into stu-1 for today's view
  const liveMinhAnhSession = useMemo(() => {
    const activeNonEmpty = studentChatSessions.find((s) => s.messages.length > 0);
    return activeNonEmpty || studentChatSessions[0];
  }, [studentChatSessions]);

  const studentsWithSnapshot = useMemo(() => {
    return DEMO_CLASS_STUDENTS.map((stu) => {
      if (stu.id === 'stu-1' && dateFilter === 'today' && liveMinhAnhSession) {
        const liveRisk = getRiskLevelFromScore(liveMinhAnhSession.riskScore);
        const liveSelfTryRate = Math.max(20, 100 - liveMinhAnhSession.riskScore);
        return {
          ...stu,
          recentTopic: `${liveMinhAnhSession.subject} · ${liveMinhAnhSession.title}`,
          snap: {
            ...stu.snapshots[dateFilter],
            risk: liveRisk,
            selfTryRate: liveSelfTryRate,
            reasonSummary:
              liveRisk === 'green'
                ? 'Đang tự thử chủ động trong phiên học AI hôm nay'
                : liveRisk === 'yellow'
                  ? 'Có dấu hiệu xin gợi ý nhanh, cần nhắc giữ nhịp tự thử'
                  : 'Đang phụ thuộc nhiều vào AI trong phiên học hôm nay',
          },
        };
      }
      return {
        ...stu,
        snap: stu.snapshots[dateFilter],
      };
    });
  }, [dateFilter, liveMinhAnhSession]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studentsWithSnapshot.filter((stu) => {
      const matchesRisk = riskFilter === 'all' || stu.snap.risk === riskFilter;
      const matchesQuery =
        !q ||
        stu.name.toLowerCase().includes(q) ||
        stu.recentTopic.toLowerCase().includes(q);
      return matchesRisk && matchesQuery;
    });
  }, [studentsWithSnapshot, riskFilter, searchQuery]);

  const summaryStats = useMemo(() => {
    const total = filteredStudents.length;
    const avgSelfTry =
      total > 0
        ? Math.round(
            filteredStudents.reduce((acc, s) => acc + s.snap.selfTryRate, 0) / total,
          )
        : 0;
    const redCount = filteredStudents.filter((s) => s.snap.risk === 'red').length;
    const yellowCount = filteredStudents.filter((s) => s.snap.risk === 'yellow').length;
    const notedCount = filteredStudents.filter(
      (s) => Boolean(teacherNotes[s.id]?.note?.trim()),
    ).length;

    return {total, avgSelfTry, redCount, yellowCount, notedCount};
  }, [filteredStudents, teacherNotes]);

  const priorityStudents = useMemo(() => {
    return studentsWithSnapshot.filter(
      (s) => s.snap.risk === 'red' || s.snap.risk === 'yellow',
    );
  }, [studentsWithSnapshot]);

  const selectedStudent =
    studentsWithSnapshot.find((s) => s.id === selectedStudentId) ||
    studentsWithSnapshot[0];

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    setDraftNote(teacherNotes[studentId]?.note || '');
    setSavedNotice(null);
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    onSaveNote(selectedStudent.id, draftNote.trim());
    setSavedNotice(`Đã lưu ghi chú can thiệp cho ${selectedStudent.name}.`);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#0369A1]">
              Cô Thu Hà · Chủ nhiệm lớp 7A2 · 8 học sinh theo dõi mẫu
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0C3559] mt-1">
              Bảng điều khiển giáo viên
            </h1>
            <p className="text-sm text-[#355A7A] mt-1">
              Dùng màu xanh – vàng – đỏ theo hành vi học tập để biết bạn nào cần hỗ trợ trước.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355A7A] mr-1">
              <Calendar className="w-4 h-4 text-[#0369A1]" />
              Khoảng thời gian:
            </span>
            <div className="flex items-center gap-1 p-1 bg-[#EDF6FC] border border-[#CBE0F0] rounded-xl">
              {(['today', '7days', '30days'] as DateRangeFilter[]).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDateFilter(range)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dateFilter === range
                      ? 'bg-[#0369A1] text-white'
                      : 'text-[#355A7A] hover:bg-white'
                  }`}
                >
                  {DATE_LABELS[range]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 sm:p-5 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0]">
            <div className="text-xs font-semibold text-[#355A7A]">
              Học sinh theo bộ lọc ({DATE_LABELS[dateFilter]})
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0C3559] font-mono tabular-nums mt-2">
              {summaryStats.total} <span className="text-sm font-sans font-semibold">bạn</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0]">
            <div className="text-xs font-semibold text-[#355A7A]">Tỷ lệ tự thử trung bình</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0369A1] font-mono tabular-nums mt-2">
              {summaryStats.avgSelfTry}%
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
            <div className="text-xs font-semibold text-[#991B1B]">Cần quan tâm sớm (Đỏ / Vàng)</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#DC2626] font-mono tabular-nums mt-2">
              {summaryStats.redCount}{' '}
              <span className="text-sm font-sans font-semibold text-[#D97706]">
                / {summaryStats.yellowCount} vàng
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-[#FFF7ED] border border-[#FED7AA]">
            <div className="text-xs font-semibold text-[#9A3412]">Đã có ghi chú can thiệp</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#C2410C] font-mono tabular-nums mt-2">
              {summaryStats.notedCount}{' '}
              <span className="text-sm font-sans font-semibold">học sinh</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#E2EFF8]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F7FBFE] border border-[#CBE0F0] rounded-xl">
            {(
              [
                {key: 'all', label: 'Tất cả mức'},
                {key: 'green', label: 'Xanh · Chủ động'},
                {key: 'yellow', label: 'Vàng · Nhắc nhẹ'},
                {key: 'red', label: 'Đỏ · Cần giúp'},
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRiskFilter(item.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  riskFilter === item.key
                    ? 'bg-[#0C3559] text-white'
                    : 'text-[#355A7A] hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#6A8DA9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên học sinh hoặc môn..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#CBE0F0] bg-[#F8FBFE] text-sm text-[#0C3559] placeholder:text-[#6A8DA9] focus:outline-2 focus:outline-[#0284C7]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-[#CBE0F0] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#0C3559]">
                Bạn cần quan tâm ({DATE_LABELS[dateFilter]})
              </h2>
              <span className="text-xs text-[#476E8E] font-mono tabular-nums">
                {priorityStudents.length} học sinh
              </span>
            </div>

            {priorityStudents.length === 0 ? (
              <p className="text-sm text-[#059669] py-2">
                Cả lớp đều đang giữ mức chủ động xanh rất tốt trong khoảng thời gian này!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {priorityStudents.map((stu) => (
                  <button
                    key={stu.id}
                    type="button"
                    onClick={() => handleSelectStudent(stu.id)}
                    className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                      selectedStudent?.id === stu.id
                        ? 'border-[#0369A1] bg-[#EDF6FC]'
                        : 'border-[#CBE0F0] bg-[#F8FBFE] hover:border-[#0284C7]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#0C3559]">{stu.name}</span>
                      <RiskBadge risk={stu.snap.risk} />
                    </div>
                    <p className="text-xs text-[#355A7A] leading-relaxed">
                      {stu.snap.reasonSummary}
                    </p>
                    <div className="flex items-center justify-between text-xs font-mono text-[#476E8E] tabular-nums pt-1">
                      <span>Tự thử: {stu.snap.selfTryRate}%</span>
                      <span>Xin sớm: {stu.snap.earlySolutionClicks} lần</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#CBE0F0] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#CBE0F0] flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#0C3559]">
                Danh sách học sinh lớp 7A2
              </h2>
              <span className="text-xs text-[#476E8E]">
                Chạm vào từng dòng để ghi chú can thiệp
              </span>
            </div>

            {filteredStudents.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[#0C3559]">
                  Không tìm thấy học sinh phù hợp bộ lọc.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRiskFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold text-[#0369A1] hover:underline cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#EDF6FC] border-b border-[#CBE0F0] text-xs font-semibold text-[#355A7A]">
                      <th className="py-3 px-4">Học sinh</th>
                      <th className="py-3 px-4">Mức rủi ro</th>
                      <th className="py-3 px-4 text-right">Tự thử</th>
                      <th className="py-3 px-4 text-right">Xin sớm</th>
                      <th className="py-3 px-4 text-right">Số bước</th>
                      <th className="py-3 px-4">Ghi chú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2EFF8] text-sm">
                    {filteredStudents.map((stu) => {
                      const isSelected = selectedStudent?.id === stu.id;
                      const hasNote = Boolean(teacherNotes[stu.id]?.note?.trim());
                      return (
                        <tr
                          key={stu.id}
                          onClick={() => handleSelectStudent(stu.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#EDF6FC]' : 'bg-white hover:bg-[#F7FBFE]'
                          }`}
                        >
                          <td className="py-3 px-4">
                            <div className="font-bold text-[#0C3559]">{stu.name}</div>
                            <div className="text-xs text-[#476E8E] truncate max-w-[200px]">
                              {stu.recentTopic}
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <RiskBadge risk={stu.snap.risk} />
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0C3559]">
                            {stu.snap.selfTryRate}%
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-[#355A7A]">
                            {stu.snap.earlySolutionClicks}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-[#355A7A]">
                            {stu.snap.stepsSubmitted}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {hasNote ? (
                              <span className="font-semibold text-[#0369A1]">Đã ghi chú</span>
                            ) : (
                              <span className="text-[#6A8DA9]">Chưa có</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#CBE0F0] p-5 sm:p-6 space-y-5 lg:sticky lg:top-20">
          {selectedStudent && (
            <>
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2EFF8]">
                <div>
                  <p className="text-xs font-semibold text-[#0369A1]">Ô ghi chú can thiệp</p>
                  <h2 className="text-lg font-bold text-[#0C3559] mt-0.5">
                    {selectedStudent.name}
                  </h2>
                  <div className="mt-1">
                    <RiskBadge risk={selectedStudent.snap.risk} />
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0] flex items-center justify-center text-[#0369A1] shrink-0">
                  <FileEdit className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2 text-sm text-[#355A7A]">
                <div>
                  <span className="font-semibold text-[#0C3559]">Chủ đề gần nhất:</span>{' '}
                  {selectedStudent.recentTopic}
                </div>
                <div>
                  <span className="font-semibold text-[#0C3559]">Nhận xét hành vi:</span>{' '}
                  {selectedStudent.snap.reasonSummary}
                </div>
                <div className="text-xs text-[#476E8E] font-mono tabular-nums pt-1">
                  {DATE_LABELS[dateFilter]} · {selectedStudent.snap.sessionsCount} lượt hỏi ·{' '}
                  {selectedStudent.snap.trendLabel}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#476E8E]">Gợi ý câu can thiệp nhanh:</p>
                <div className="space-y-1.5">
                  {QUICK_NOTE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => {
                        setDraftNote(tpl);
                        setSavedNotice(null);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs text-[#0C3559] bg-[#F7FBFE] hover:bg-[#EDF6FC] border border-[#CBE0F0] transition-colors cursor-pointer"
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleNoteSubmit} className="space-y-3">
                <label
                  htmlFor="teacher-intervention-note"
                  className="block text-xs font-semibold text-[#0C3559]"
                >
                  Nội dung ghi chú của giáo viên
                </label>
                <textarea
                  id="teacher-intervention-note"
                  rows={4}
                  value={draftNote}
                  onChange={(e) => {
                    setDraftNote(e.target.value);
                    setSavedNotice(null);
                  }}
                  placeholder="Ghi lại hướng hỗ trợ nhẹ nhàng hoặc lịch trao đổi cùng học sinh..."
                  className="w-full rounded-xl border border-[#CBE0F0] bg-[#F8FBFE] px-3.5 py-2.5 text-sm text-[#0C3559] placeholder:text-[#6A8DA9] focus:outline-2 focus:outline-[#0284C7]"
                />

                {teacherNotes[selectedStudent.id]?.updatedAt && (
                  <p className="text-xs text-[#476E8E]">
                    Cập nhật gần nhất: {teacherNotes[selectedStudent.id].updatedAt}
                  </p>
                )}

                {savedNotice && (
                  <p className="text-xs font-semibold text-[#059669] flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 shrink-0" />
                    {savedNotice}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Lưu ghi chú can thiệp
                </button>
              </form>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
