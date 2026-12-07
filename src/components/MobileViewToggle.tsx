import { List, Map as MapIcon, SlidersHorizontal } from 'lucide-react';

export type MobileView = 'list' | 'map';

interface MobileViewToggleProps {
  activeView: MobileView;
  resultCount: number;
  activeFilterCount: number;
  filtersOpen: boolean;
  onChange: (view: MobileView) => void;
  onToggleFilters: () => void;
}

export function MobileViewToggle({
  activeView,
  resultCount,
  activeFilterCount,
  filtersOpen,
  onChange,
  onToggleFilters,
}: MobileViewToggleProps) {
  return (
    <div className="lg:hidden shrink-0 bg-[#1C222C] border-b border-[#2D3646] px-3.5 py-2">
      <div className="flex items-center gap-2">
        <div
          role="tablist"
          aria-label="สลับมุมมองแผนที่และรายการร้าน"
          className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#13171D] border border-[#2D3646]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'map'}
            onClick={() => onChange('map')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              activeView === 'map'
                ? 'bg-[#D98A1C] text-[#13171D]'
                : 'text-[#C6CDD8] hover:text-[#EFECE6]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>แผนที่</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'list'}
            onClick={() => onChange('list')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              activeView === 'list'
                ? 'bg-[#D98A1C] text-[#13171D]'
                : 'text-[#C6CDD8] hover:text-[#EFECE6]'
            }`}
          >
            <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">รายการ ({resultCount})</span>
          </button>
        </div>

        {activeView === 'map' && (
          <button
            type="button"
            onClick={onToggleFilters}
            aria-expanded={filtersOpen}
            aria-label="ตัวกรอง"
            title="ตัวกรอง"
            className={`relative shrink-0 inline-flex items-center justify-center w-12 min-h-[48px] rounded-xl border transition-colors cursor-pointer ${
              filtersOpen || activeFilterCount > 0
                ? 'bg-[#2B2317] border-[#D98A1C] text-[#F2C679]'
                : 'bg-[#13171D] border-[#2D3646] text-[#C6CDD8] hover:text-[#EFECE6]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D98A1C] text-[#13171D] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
