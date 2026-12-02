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
    <div className="lg:hidden shrink-0 bg-[#EFECE3] border-b border-[#DDD6C7] px-4 py-2">
      <div
        role="tablist"
        aria-label="สลับมุมมองรายการร้านและแผนที่"
        className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#E2DCCE]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'list'}
          onClick={() => onChange('list')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeView === 'list'
              ? 'bg-[#1C2128] text-[#F9F7F2]'
              : 'text-[#364150] hover:text-[#1C2128]'
          }`}
        >
          <List className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>รายการร้าน ({resultCount})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'map'}
          onClick={() => onChange('map')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeView === 'map'
              ? 'bg-[#1C2128] text-[#F9F7F2]'
              : 'text-[#364150] hover:text-[#1C2128]'
          }`}
        >
          <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>แผนที่</span>
        </button>
      </div>
    </div>
  );
}
