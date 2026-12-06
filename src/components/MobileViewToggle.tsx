import { List, Map as MapIcon } from 'lucide-react';

export type MobileView = 'list' | 'map';

interface MobileViewToggleProps {
  activeView: MobileView;
  resultCount: number;
  onChange: (view: MobileView) => void;
}

export function MobileViewToggle({
  activeView,
  resultCount,
  onChange,
}: MobileViewToggleProps) {
  return (
    <div className="lg:hidden shrink-0 bg-[#1C222C] border-b border-[#2D3646] px-4 py-2">
      <div
        role="tablist"
        aria-label="สลับมุมมองแผนที่และรายการร้าน"
        className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#13171D] border border-[#2D3646]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'map'}
          onClick={() => onChange('map')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeView === 'map'
              ? 'bg-[#D98A1C] text-[#13171D]'
              : 'text-[#C6CDD8] hover:text-[#EFECE6]'
          }`}
        >
          <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>แผนที่</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'list'}
          onClick={() => onChange('list')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeView === 'list'
              ? 'bg-[#D98A1C] text-[#13171D]'
              : 'text-[#C6CDD8] hover:text-[#EFECE6]'
          }`}
        >
          <List className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>รายการร้าน ({resultCount})</span>
        </button>
      </div>
    </div>
  );
}
