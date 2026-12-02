import {
  ChevronDown,
  DoorClosed,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { countActiveFilters } from '../lib/venueHelpers';
import type { VenueFilters } from '../types/venue';

interface FilterBarProps {
  filters: VenueFilters;
  provinces: string[];
  systems: string[];
  onChange: (next: VenueFilters) => void;
  onReset: () => void;
}

export function FilterBar({
  filters,
  provinces,
  systems,
  onChange,
  onReset,
}: FilterBarProps) {
  const activeCount = countActiveFilters(filters);

  return (
    <section
      aria-label="ค้นหาและกรองร้าน"
      className="bg-[#EFECE3] border-b border-[#DDD6C7] px-4 py-3 sm:px-5 space-y-2 shrink-0"
    >
      {/* Search input */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#525B66] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="ค้นหาชื่อร้าน ย่าน BTS/MRT หรือจังหวัด..."
          aria-label="ค้นหาชื่อร้าน ย่าน หรือจังหวัด"
          className="w-full h-11 lg:h-10 pl-10 pr-11 rounded-lg bg-[#FFFFFF] border border-[#C9BFA9] text-sm text-[#1C2128] placeholder:text-[#5E6773] focus:border-[#1C2128] focus:outline-none transition-colors"
        />
        {filters.query.length > 0 && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, query: '' })}
            aria-label="ล้างคำค้นหา"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center text-[#525B66] hover:text-[#1C2128] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Province & Game System selects */}
      <div className="grid grid-cols-2 gap-2">
        <label className="relative block">
          <span className="sr-only">เลือกจังหวัด</span>
          <select
            value={filters.province}
            onChange={(e) => onChange({ ...filters, province: e.target.value })}
            aria-label="จังหวัด"
            className="w-full h-11 lg:h-9 pl-3 pr-8 rounded-lg bg-[#FFFFFF] border border-[#C9BFA9] text-xs sm:text-[13px] font-medium text-[#1C2128] focus:border-[#1C2128] focus:outline-none cursor-pointer appearance-none"
          >
            <option value="all">จังหวัด: ทั้งหมด</option>
            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#525B66] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </label>

        <label className="relative block">
          <span className="sr-only">เลือกระบบเกม</span>
          <select
            value={filters.system}
            onChange={(e) => onChange({ ...filters, system: e.target.value })}
            aria-label="ระบบเกม"
            className="w-full h-11 lg:h-9 pl-3 pr-8 rounded-lg bg-[#FFFFFF] border border-[#C9BFA9] text-xs sm:text-[13px] font-medium text-[#1C2128] focus:border-[#1C2128] focus:outline-none cursor-pointer appearance-none"
          >
            <option value="all">ระบบเกม: ทั้งหมด</option>
            {systems.map((system) => (
              <option key={system} value={system}>
                {system}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#525B66] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </label>
      </div>

      {/* Service filter chips */}
      <div className="grid grid-cols-2 lg:flex lg:flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange({ ...filters, hasGmOnly: !filters.hasGmOnly })}
          aria-pressed={filters.hasGmOnly}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            filters.hasGmOnly
              ? 'bg-[#1C2128] text-[#F9F7F2] border-[#1C2128]'
              : 'bg-[#FFFFFF] text-[#1C2128] border-[#C9BFA9] hover:border-[#1C2128]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>มี GM ประจำร้าน</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({ ...filters, privateRoomOnly: !filters.privateRoomOnly })
          }
          aria-pressed={filters.privateRoomOnly}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            filters.privateRoomOnly
              ? 'bg-[#1C2128] text-[#F9F7F2] border-[#1C2128]'
              : 'bg-[#FFFFFF] text-[#1C2128] border-[#C9BFA9] hover:border-[#1C2128]'
          }`}
        >
          <DoorClosed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>มีห้องส่วนตัว</span>
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="col-span-2 lg:col-span-1 inline-flex items-center justify-center gap-1 min-h-[44px] lg:min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-[#8C5105] hover:bg-[#FEF3DC] transition-colors cursor-pointer lg:ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ล้าง ({activeCount})</span>
          </button>
        )}
      </div>
    </section>
  );
}
