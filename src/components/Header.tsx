import { Plus } from 'lucide-react';
import { APP_CONFIG, isPlaceholderFormUrl } from '../config';

interface HeaderProps {
  totalActiveCount: number;
}

export function Header({ totalActiveCount }: HeaderProps) {
  const isPlaceholder = isPlaceholderFormUrl(APP_CONFIG.SUBMIT_VENUE_FORM_URL);

  return (
    <header className="shrink-0 bg-[#1C2128] text-[#F9F7F2] border-b-2 border-[#D98A1C]">
      <div className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-lg bg-[#D98A1C] text-[#1C2128] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
              <polygon
                points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5"
                stroke="#1C2128"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M16 4L25.5 21H6.5L16 4Z"
                stroke="#1C2128"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="16.5" r="2" fill="#1C2128" />
            </svg>
          </div>
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-display text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-[#F9F7F2] leading-none">
              DND-TH
            </h1>
            <p className="hidden md:block text-xs text-[#C5CEDB] border-l border-[#374151] pl-3 truncate">
              แผนที่และรายชื่อร้านเล่น D&amp;D และ TRPG ในประเทศไทย ({totalActiveCount} ร้าน · จองล่วงหน้า)
            </p>
          </div>
        </div>

        <a
          href={APP_CONFIG.SUBMIT_VENUE_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          title={
            isPlaceholder
              ? 'ตั้งค่าลิงก์ Google Form จริงได้ที่ src/config.ts'
              : undefined
          }
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-4 rounded-lg bg-[#D98A1C] hover:bg-[#E59A2C] active:bg-[#C27812] text-[#14181E] font-semibold text-xs sm:text-sm whitespace-nowrap transition-colors duration-150"
        >
          <Plus className="w-4 h-4 stroke-[2.5] shrink-0" aria-hidden="true" />
          <span>เพิ่มร้าน / อัปเดตข้อมูล</span>
        </a>
      </div>
    </header>
  );
}
