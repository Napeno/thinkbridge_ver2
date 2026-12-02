import {GraduationCap, RotateCcw, Users, X} from 'lucide-react';
import {useState} from 'react';
import {MASCOT_IDLE_IMG} from '../data/demoData';
import type {UserRole} from '../types/thinkbridge';

interface DemoLoginModalProps {
  isOpen: boolean;
  currentRole: UserRole;
  onClose: () => void;
  onSelectRole: (role: 'student' | 'teacher') => void;
  onResetDemo: () => void;
}

export function DemoLoginModal({
  isOpen,
  currentRole,
  onClose,
  onSelectRole,
  onResetDemo,
}: DemoLoginModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082F49]/60 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-login-title"
    >
      <div className="w-full max-w-xl bg-white rounded-2xl border border-[#CBE0F0] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#EDF6FC] border-b border-[#CBE0F0]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#CBE0F0] bg-white shrink-0 flex items-center justify-center">
              {!imgFailed ? (
                <img
                  src={MASCOT_IDLE_IMG}
                  alt="Linh vật Sóc Nâu ThinkBridge"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <GraduationCap className="w-5 h-5 text-[#0369A1]" />
              )}
            </div>
            <div>
              <h2 id="demo-login-title" className="text-lg font-bold text-[#0C3559]">
                Đăng nhập thử ThinkBridge
              </h2>
              <p className="text-xs text-[#3B6487]">
                Chọn nhanh một vai trò để trải nghiệm ngay, dữ liệu lưu tại máy bạn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-[#3B6487] hover:bg-white hover:text-[#0C3559] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => {
                onSelectRole('student');
                onClose();
              }}
              className={`text-left p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[168px] ${
                currentRole === 'student'
                  ? 'border-[#EA580C] bg-[#FFF7ED]'
                  : 'border-[#CBE0F0] bg-white hover:border-[#EA580C] hover:bg-[#FFF7ED]/60'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#EA580C] text-white flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-base font-bold text-[#0C3559]">Học sinh demo</div>
                <p className="text-sm text-[#3B6487] mt-1 leading-relaxed">
                  Nguyễn Minh Anh · Lớp 7A2. Hỏi bài với gia sư AI, tự thử qua cổng và đổi quà hạt dẻ.
                </p>
              </div>
              <span className="text-sm font-semibold text-[#C2410C]">
                Vào góc học tập →
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectRole('teacher');
                onClose();
              }}
              className={`text-left p-5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-4 min-h-[168px] ${
                currentRole === 'teacher'
                  ? 'border-[#0284C7] bg-[#EDF6FC]'
                  : 'border-[#CBE0F0] bg-white hover:border-[#0284C7] hover:bg-[#EDF6FC]/70'
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#0369A1] text-white flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-base font-bold text-[#0C3559]">Giáo viên demo</div>
                <p className="text-sm text-[#3B6487] mt-1 leading-relaxed">
                  Cô Thu Hà · Chủ nhiệm 7A2. Lọc mức rủi ro xanh – vàng – đỏ và ghi chú can thiệp.
                </p>
              </div>
              <span className="text-sm font-semibold text-[#0369A1]">
                Mở bảng điều khiển lớp →
              </span>
            </button>
          </div>

          <div className="pt-3 border-t border-[#E2EFF8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-[#476E8E]">
              Cần thuyết trình lại từ đầu? Bạn có thể khôi phục điểm, hạt dẻ và ghi chú mẫu.
            </p>
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                onClose();
              }}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[#0369A1] bg-[#EDF6FC] hover:bg-[#DCEEFB] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục dữ liệu mẫu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
