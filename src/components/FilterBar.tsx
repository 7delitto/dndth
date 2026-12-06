import {
  Car,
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
      className="bg-[#1C222C] border-b border-[#2D3646] px-4 py-3 sm:px-5 space-y-2 shrink-0"
    >
      {/* Search input */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#97A3B5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="ค้นหาชื่อร้าน ย่าน BTS/MRT หรือจังหวัด..."
          aria-label="ค้นหาชื่อร้าน ย่าน หรือจังหวัด"
          className="w-full h-11 lg:h-10 pl-10 pr-11 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#8A96A8] focus:border-[#D98A1C] focus:outline-none transition-colors"
        />
        {filters.query.length > 0 && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, query: '' })}
            aria-label="ล้างคำค้นหา"
            className="absolute right-0 top-1/2 -translate-y-1/2 w-11 h-11 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center text-[#97A3B5] hover:text-[#EFECE6] cursor-pointer"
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
            className="w-full h-11 lg:h-9 pl-3 pr-8 rounded-lg bg-[#161B23] border border-[#394457] text-xs font-medium text-[#EFECE6] focus:border-[#D98A1C] focus:outline-none cursor-pointer appearance-none"
          >
            <option value="all">จังหวัด: ทั้งหมด</option>
            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#97A3B5] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </label>

        <label className="relative block">
          <span className="sr-only">เลือกระบบเกม</span>
          <select
            value={filters.system}
            onChange={(e) => onChange({ ...filters, system: e.target.value })}
            aria-label="ระบบเกม"
            className="w-full h-11 lg:h-9 pl-3 pr-8 rounded-lg bg-[#161B23] border border-[#394457] text-xs font-medium text-[#EFECE6] focus:border-[#D98A1C] focus:outline-none cursor-pointer appearance-none"
          >
            <option value="all">ระบบเกม: ทั้งหมด</option>
            {systems.map((system) => (
              <option key={system} value={system}>
                {system}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 text-[#97A3B5] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </label>
      </div>

      {/* Service & facility filter chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange({ ...filters, hasGmOnly: !filters.hasGmOnly })}
          aria-pressed={filters.hasGmOnly}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            filters.hasGmOnly
              ? 'bg-[#D98A1C] text-[#13171D] border-[#D98A1C]'
              : 'bg-[#161B23] text-[#C6CDD8] border-[#394457] hover:border-[#64748B] hover:text-[#EFECE6]'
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
              ? 'bg-[#D98A1C] text-[#13171D] border-[#D98A1C]'
              : 'bg-[#161B23] text-[#C6CDD8] border-[#394457] hover:border-[#64748B] hover:text-[#EFECE6]'
          }`}
        >
          <DoorClosed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Private Room</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({ ...filters, hasParkingOnly: !filters.hasParkingOnly })
          }
          aria-pressed={filters.hasParkingOnly}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[34px] px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
            filters.hasParkingOnly
              ? 'bg-[#D98A1C] text-[#13171D] border-[#D98A1C]'
              : 'bg-[#161B23] text-[#C6CDD8] border-[#394457] hover:border-[#64748B] hover:text-[#EFECE6]'
          }`}
        >
          <Car className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>มีที่จอดรถ</span>
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1 min-h-[44px] lg:min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-[#F2C679] hover:bg-[#2B2317] transition-colors cursor-pointer ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ล้าง ({activeCount})</span>
          </button>
        )}
      </div>
    </section>
  );
}
