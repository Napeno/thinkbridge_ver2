import {Award, BookOpen, MessageSquareText} from 'lucide-react';
import type {StudentTab} from '../types/thinkbridge';

interface MobileBottomNavProps {
  activeTab: StudentTab;
  onSelectTab: (tab: StudentTab) => void;
}

export function MobileBottomNav({activeTab, onSelectTab}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Điều hướng học sinh trên điện thoại"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-[#CBE0F0] grid grid-cols-3"
    >
      <button
        type="button"
        onClick={() => onSelectTab('chat')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'chat' ? 'text-[#EA580C]' : 'text-[#476E8E]'
        }`}
      >
        <MessageSquareText className="w-4 h-4" />
        <span>Hỏi bài AI</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('journal')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'journal' ? 'text-[#EA580C]' : 'text-[#476E8E]'
        }`}
      >
        <BookOpen className="w-4 h-4" />
        <span>Nhật ký</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('rewards')}
        className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
          activeTab === 'rewards' ? 'text-[#EA580C]' : 'text-[#476E8E]'
        }`}
      >
        <Award className="w-4 h-4" />
        <span>Xếp hạng &amp; Quà</span>
      </button>
    </nav>
  );
}
