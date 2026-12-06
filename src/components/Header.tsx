import { Plus, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  totalActiveCount: number;
  pendingCount: number;
  isAdmin: boolean;
  onOpenEditor: () => void;
  onOpenAdmin: () => void;
}

export function Header({
  totalActiveCount,
  pendingCount,
  isAdmin,
  onOpenEditor,
  onOpenAdmin,
}: HeaderProps) {
  return (
    <header className="shrink-0 bg-[#13171D] text-[#EFECE6] border-b-2 border-[#D98A1C]">
      <div className="h-14 lg:h-16 px-3.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-lg bg-[#D98A1C] text-[#13171D] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
              <polygon
                points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5"
                stroke="#13171D"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M16 4L25.5 21H6.5L16 4Z"
                stroke="#13171D"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="16.5" r="2" fill="#13171D" />
            </svg>
          </div>
          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-display text-xl sm:text-[22px] font-bold tracking-[-0.02em] text-[#EFECE6] leading-none">
              DND-TH
            </h1>
            <p className="hidden md:block text-xs text-[#A8B3C4] border-l border-[#2D3646] pl-3 truncate">
              แผนที่และรายชื่อร้านเล่น D&amp;D และ TRPG ในประเทศไทย ({totalActiveCount} ร้าน · จองล่วงหน้า)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`relative inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              isAdmin
                ? 'bg-[#2B2317] border-[#D98A1C] text-[#F2C679]'
                : 'bg-[#1C222C] hover:bg-[#262F3D] border-[#394457] text-[#C6CDD8] hover:text-[#EFECE6]'
            }`}
            title="เข้าสู่ระบบแอดมินเพื่อตรวจสอบและอนุมัติข้อมูลร้าน"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{isAdmin ? 'แอดมิน (เปิดอยู่)' : 'แอดมิน'}</span>
            {pendingCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#D98A1C] text-[#13171D] text-[11px] font-bold tabular-nums">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] lg:min-h-[44px] px-3 sm:px-4 rounded-lg bg-[#D98A1C] hover:bg-[#E59A2C] active:bg-[#C27812] text-[#13171D] font-semibold text-xs sm:text-sm whitespace-nowrap transition-colors duration-150 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5] shrink-0" aria-hidden="true" />
            <span className="sm:hidden">เพิ่มร้าน</span>
            <span className="hidden sm:inline">เพิ่มร้าน / อัปเดตข้อมูล</span>
          </button>
        </div>
      </div>
    </header>
  );
}
