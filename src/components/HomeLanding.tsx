import {ArrowRight, Award, BookOpen, Compass, GraduationCap, Lightbulb, Users} from 'lucide-react';
import {useState} from 'react';
import {HERO_STUDY_IMG, MASCOT_IDLE_IMG, SLOGAN_VI} from '../data/demoData';

interface HomeLandingProps {
  onSelectRole: (role: 'student' | 'teacher') => void;
}

export function HomeLanding({onSelectRole}: HomeLandingProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [mascotImgError, setMascotImgError] = useState(false);

  return (
    <main className="pb-16">
      <div className="bg-[#083D6B] text-sky-50 border-b border-[#0E63AC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="text-sm sm:text-base font-semibold tracking-tight text-white">
            {SLOGAN_VI}
          </p>
          <span className="text-xs text-sky-200 whitespace-nowrap shrink-0">
            Bản trải nghiệm tương tác · Lưu ngay trên thiết bị
          </span>
        </div>
      </div>

      <section className="bg-gradient-to-b from-[#0B4F8A] via-[#0E5E9F] to-[#EDF6FC] pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-10 flex flex-col justify-between gap-8 shadow-sm">
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#CBE0F0] bg-[#EDF6FC] shrink-0 flex items-center justify-center">
                    {!mascotImgError ? (
                      <img
                        src={MASCOT_IDLE_IMG}
                        alt="Sóc Nâu đồng hành học tập"
                        referrerPolicy="no-referrer"
                        onError={() => setMascotImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Compass className="w-6 h-6 text-[#0369A1]" />
                    )}
                  </div>
                  <div className="text-sm text-[#3B6487]">
                    <span className="font-semibold text-[#0369A1]">Gia sư Sóc Nâu</span>
                    <span aria-hidden="true" className="mx-2">·</span>
                    <span>Hướng dẫn từng bước, không giải hộ</span>
                  </div>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0C3559] leading-[1.18] tracking-tight text-balance">
                  Hiểu bài thật sâu nhờ tự nghĩ trước khi mở đáp án
                </h1>

                <p className="text-base sm:text-lg text-[#355A7A] leading-relaxed max-w-2xl">
                  ThinkBridge giúp học sinh rèn thói quen tự thử qua từng bước gợi ý nhẹ nhàng, tích hạt dẻ đổi quà vui mắt, đồng thời giúp giáo viên kịp thời đồng hành cùng những bạn cần hỗ trợ.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectRole('student')}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                  >
                    <GraduationCap className="w-5 h-5" />
                    Vào vai Học sinh demo
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectRole('teacher')}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-[#0369A1] bg-[#EDF6FC] hover:bg-[#DCEEFB] border border-[#B7D7EE] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
                  >
                    <Users className="w-5 h-5" />
                    Vào vai Giáo viên demo
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-[#4A7090]">
                  Không cần tạo tài khoản · Chạm một nút để dùng thử ngay trong buổi thuyết trình
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#CBE0F0] bg-[#0B4F8A] flex flex-col">
              <div className="relative flex-1 min-h-[260px] lg:h-full">
                {!heroImgError ? (
                  <img
                    src={HERO_STUDY_IMG}
                    alt="Bàn học tập thông minh ThinkBridge với vở nháp và sơ đồ bước đi"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0369A1] to-[#0C4A6E] flex flex-col items-center justify-center p-8 text-white text-center gap-3">
                    <BookOpen className="w-12 h-12 text-[#FDBA74]" />
                    <p className="text-lg font-bold">ThinkBridge Study Desk</p>
                    <p className="text-sm text-sky-100">Học từng bước vững vàng cùng Sóc Nâu</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#082F49]/90 via-[#082F49]/55 to-transparent p-5 text-white">
                  <div className="text-xs font-medium text-[#FED7AA]">Cổng tự thử thông minh</div>
                  <div className="text-base font-bold mt-0.5">
                    Viết ít nhất 1 bước làm để mở lời giải &amp; nhận hạt dẻ
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 mt-4">
        <div className="bg-white rounded-2xl border border-[#CBE0F0] p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <p className="text-sm font-semibold text-[#C2410C]">Cách sử dụng trong 3 bước</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C3559] mt-1 text-balance">
              Nhìn là hiểu ngay, học vui mà vẫn giữ thói quen tự nghĩ
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums">
                  Bước 01
                </span>
                <div className="w-10 h-10 rounded-lg bg-white border border-[#CBE0F0] flex items-center justify-center text-[#0369A1]">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#0C3559]">Hỏi bài</h3>
              <p className="text-sm sm:text-base text-[#355A7A] leading-relaxed">
                Gõ câu hỏi hoặc chụp ảnh bài tập gửi cho Sóc Nâu. Gia sư đọc đề và tóm tắt điều cần tìm ngay lập tức.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#EDF6FC] border border-[#CBE0F0] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums">
                  Bước 02
                </span>
                <div className="w-10 h-10 rounded-lg bg-white border border-[#CBE0F0] flex items-center justify-center text-[#0369A1]">
                  <Lightbulb className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#0C3559]">Tự thử với gợi ý</h3>
              <p className="text-sm sm:text-base text-[#355A7A] leading-relaxed">
                AI chỉ gợi ý từng bước nhỏ. Nếu bấm “Xem lời giải” quá sớm, Cổng tự thử sẽ mời bạn viết ít nhất 1 bước nháp của riêng mình.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-[#C2410C] tabular-nums">
                  Bước 03
                </span>
                <div className="w-10 h-10 rounded-lg bg-white border border-[#FED7AA] flex items-center justify-center text-[#EA580C]">
                  <Award className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#0C3559]">
                Nhận thưởng khi học có trách nhiệm
              </h3>
              <p className="text-sm sm:text-base text-[#355A7A] leading-relaxed">
                Mỗi lần tự suy nghĩ trước khi hỏi, bạn được cộng điểm tư duy lên hạng Đồng – Bạc – Vàng – Bạch kim và nhận hạt dẻ đổi quà.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
