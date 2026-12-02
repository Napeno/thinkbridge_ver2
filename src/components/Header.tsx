import type {StudentTab, UserRole} from '../types/thinkbridge';

interface HeaderProps {
  role: UserRole;
  studentTab: StudentTab;
  onGoHome: () => void;
  onSelectStudentTab: (tab: StudentTab) => void;
  onOpenDemoLogin: () => void;
  onSelectRole: (role: 'student' | 'teacher') => void;
}

export function Header({
  role,
  studentTab,
  onGoHome,
  onSelectStudentTab,
  onOpenDemoLogin,
  onSelectRole,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#0B4F8A] text-white border-b border-[#0E63AC]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onGoHome}
          className="text-xl font-extrabold tracking-tight text-white hover:text-[#FED7AA] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white rounded"
        >
          ThinkBridge
        </button>

        {role === null && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-sky-100">
            <a
              href="#how-it-works"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cách dùng
            </a>
            <button
              type="button"
              onClick={() => onSelectRole('student')}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Học sinh demo
            </button>
            <button
              type="button"
              onClick={() => onSelectRole('teacher')}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Giáo viên demo
            </button>
          </nav>
        )}

        {role === 'student' && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-sky-100">
            <button
              type="button"
              onClick={() => onSelectStudentTab('chat')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studentTab === 'chat'
                  ? 'border-[#F97316] text-white font-semibold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Hỏi bài AI
            </button>
            <button
              type="button"
              onClick={() => onSelectStudentTab('journal')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studentTab === 'journal'
                  ? 'border-[#F97316] text-white font-semibold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Nhật ký tư duy
            </button>
            <button
              type="button"
              onClick={() => onSelectStudentTab('rewards')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                studentTab === 'rewards'
                  ? 'border-[#F97316] text-white font-semibold'
                  : 'border-transparent hover:text-white'
              }`}
            >
              Xếp hạng & Đổi quà
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="py-1 border-b-2 border-transparent hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Trang chủ
            </button>
          </nav>
        )}

        {role === 'teacher' && (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-sky-100">
            <span className="py-1 border-b-2 border-[#F97316] text-white font-semibold whitespace-nowrap shrink-0">
              Bảng điều khiển lớp
            </span>
            <button
              type="button"
              onClick={() => onSelectRole('student')}
              className="py-1 border-b-2 border-transparent hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Thử vai học sinh
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="py-1 border-b-2 border-transparent hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Trang chủ
            </button>
          </nav>
        )}

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenDemoLogin}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {role === null ? 'Đăng nhập thử' : 'Đổi vai demo'}
          </button>
        </div>
      </div>
    </header>
  );
}
