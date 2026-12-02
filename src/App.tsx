import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Database,
  Plus,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
} from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { MobileViewToggle, type MobileView } from './components/MobileViewToggle';
import { VenueCard } from './components/VenueCard';
import { VenueDetailDrawer } from './components/VenueDetailDrawer';
import { VenueMap } from './components/VenueMap';
import { APP_CONFIG, isPlaceholderFormUrl } from './config';
import { loadVenues } from './lib/csvLoader';
import {
  countActiveFilters,
  filterVenues,
  getUniqueProvinces,
  getUniqueSystems,
} from './lib/venueHelpers';
import type { Venue, VenueFilters } from './types/venue';

const INITIAL_FILTERS: VenueFilters = {
  query: '',
  province: 'all',
  hasGmOnly: false,
  privateRoomOnly: false,
  system: 'all',
  showClosed: false,
};

function VenueListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="กำลังโหลดรายชื่อร้าน">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-xl bg-[#FFFFFF] border border-[#DDD6C7] p-4 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-5 w-3/5 rounded bg-[#EFECE3]" />
            <div className="h-5 w-24 rounded bg-[#F5F2EB]" />
          </div>
          <div className="h-4 w-1/2 rounded bg-[#F5F2EB]" />
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-md bg-[#F5F2EB]" />
            <div className="h-6 w-24 rounded-md bg-[#F5F2EB]" />
            <div className="h-6 w-16 rounded-md bg-[#F5F2EB]" />
          </div>
          <div className="h-10 w-full rounded-lg bg-[#EFECE3]" />
        </div>
      ))}
    </div>
  );
}

export function App() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [dataSource, setDataSource] = useState<'sheets' | 'local'>('local');
  const [fallbackNotice, setFallbackNotice] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<VenueFilters>(INITIAL_FILTERS);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [hoveredVenueId, setHoveredVenueId] = useState<string | null>(null);
  const [drawerVenueId, setDrawerVenueId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<MobileView>('list');
  const [mobileMapFiltersOpen, setMobileMapFiltersOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    loadVenues(controller.signal)
      .then((result) => {
        setVenues(result.venues);
        setDataSource(result.source);
        setFallbackNotice(result.fallbackNotice);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setFallbackNotice('เกิดข้อผิดพลาดระหว่างโหลดข้อมูลร้าน');
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const provinces = useMemo(() => getUniqueProvinces(venues), [venues]);
  const systems = useMemo(() => getUniqueSystems(venues), [venues]);
  const activeVenueTotal = useMemo(
    () => venues.filter((v) => v.status === 'active').length,
    [venues],
  );
  const closedVenueTotal = useMemo(
    () => venues.filter((v) => v.status === 'closed').length,
    [venues],
  );

  const filteredVenues = useMemo(
    () => filterVenues(venues, filters),
    [venues, filters],
  );

  const drawerVenue = useMemo(
    () => venues.find((v) => v.id === drawerVenueId) ?? null,
    [venues, drawerVenueId],
  );

  const activeFilterCount = countActiveFilters(filters);
  const submitPlaceholder = isPlaceholderFormUrl(APP_CONFIG.SUBMIT_VENUE_FORM_URL);

  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setSelectedVenueId(null);
    setDrawerVenueId(null);
  }, []);

  const handleSelectCard = useCallback((venue: Venue) => {
    setSelectedVenueId(venue.id);
    setDrawerVenueId(venue.id);
  }, []);

  const handleOpenDetail = useCallback((venue: Venue) => {
    setSelectedVenueId(venue.id);
    setDrawerVenueId(venue.id);
  }, []);

  const handleSelectMapPin = useCallback((venue: Venue) => {
    setSelectedVenueId(venue.id);
    setDrawerVenueId(venue.id);

    const cardEl = document.getElementById(`venue-card-${venue.id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setDrawerVenueId(null);
  }, []);

  const handleSwitchMobileView = useCallback((next: MobileView) => {
    setMobileView(next);
    if (next === 'list') {
      setMobileMapFiltersOpen(false);
    }
  }, []);

  return (
    <div className="h-dvh flex flex-col bg-[#F5F2EB] text-[#1C2128] overflow-hidden">
      <Header totalActiveCount={activeVenueTotal} />

      <MobileViewToggle
        activeView={mobileView}
        resultCount={filteredVenues.length}
        onChange={handleSwitchMobileView}
      />

      <main className="relative flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[468px_1fr] overflow-hidden">
        {/* Left column: Search, filters & venue list */}
        <section
          aria-label="รายชื่อร้าน D&D และ TRPG"
          className={`${
            mobileView === 'list' ? 'flex' : 'hidden'
          } lg:flex flex-col flex-1 min-h-0 bg-[#F5F2EB] lg:border-r lg:border-[#DDD6C7] overflow-hidden`}
        >
          <FilterBar
            filters={filters}
            provinces={provinces}
            systems={systems}
            onChange={setFilters}
            onReset={handleResetFilters}
          />

          {/* Result summary & source bar */}
          <div className="shrink-0 px-4 sm:px-5 py-2 bg-[#F5F2EB] border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2 text-xs text-[#525B66]">
            <div className="font-medium tabular-nums">
              {isLoading ? (
                'กำลังโหลดรายชื่อร้าน...'
              ) : (
                <>
                  พบ <strong className="text-[#1C2128]">{filteredVenues.length}</strong> ร้าน
                  {activeFilterCount > 0 ? ' ตามตัวกรองที่เลือก' : ' ที่เปิดให้บริการ'}
                </>
              )}
            </div>

            <div className="flex items-center gap-3">
              {closedVenueTotal > 0 && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={filters.showClosed}
                    onChange={(e) =>
                      setFilters({ ...filters, showClosed: e.target.checked })
                    }
                    className="rounded border-[#C9BFA9] accent-[#1C2128]"
                  />
                  <span>รวมร้านปิด ({closedVenueTotal})</span>
                </label>
              )}

              <span className="inline-flex items-center gap-1 text-[11px] text-[#636C77]">
                <Database className="w-3 h-3" aria-hidden="true" />
                {dataSource === 'sheets' ? 'Google Sheets' : 'ฐานข้อมูลตั้งต้น'}
              </span>
            </div>
          </div>

          {fallbackNotice && (
            <div
              role="status"
              className="shrink-0 mx-4 sm:mx-5 mt-3 px-3 py-2 rounded-lg bg-[#FEF3DC] border border-[#E7C278] text-xs text-[#7C4A07] flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{fallbackNotice}</span>
            </div>
          )}

          {/* Scrollable venue cards */}
          <div className="flex-1 min-h-0 overflow-y-auto ledger-scroll px-4 sm:px-5 py-3 space-y-3">
            {isLoading ? (
              <VenueListSkeleton />
            ) : filteredVenues.length === 0 ? (
              <div className="rounded-xl bg-[#FFFFFF] border border-[#DDD6C7] p-6 text-center space-y-3">
                <div className="w-11 h-11 mx-auto rounded-full bg-[#EFECE3] text-[#525B66] flex items-center justify-center">
                  <SearchX className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-base font-bold text-[#1C2128]">
                    ไม่พบร้านที่ตรงกับเงื่อนไขนี้
                  </h2>
                  <p className="text-xs text-[#525B66] max-w-[34ch] mx-auto leading-relaxed">
                    ลองล้างตัวกรองบางตัว เช่น ระบบเกมหรือจังหวัด หรือช่วยเพิ่มร้านที่คุณรู้จักเข้าสู่รายชื่อชุมชน
                  </p>
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[38px] px-4 rounded-lg bg-[#1C2128] hover:bg-[#2C3440] text-[#FFFFFF] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ล้างตัวกรองทั้งหมด</span>
                  </button>
                  <a
                    href={APP_CONFIG.SUBMIT_VENUE_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={
                      submitPlaceholder
                        ? 'ตั้งค่าลิงก์ Google Form จริงได้ที่ src/config.ts'
                        : undefined
                    }
                    className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[38px] px-4 rounded-lg bg-[#FFFFFF] hover:bg-[#F5F2EB] border border-[#C9BFA9] text-[#1C2128] text-xs font-semibold transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>แนะนำร้านใหม่</span>
                  </a>
                </div>
              </div>
            ) : (
              <>
                {filteredVenues.map((venue) => (
                  <VenueCard
                    key={venue.id}
                    venue={venue}
                    isSelected={venue.id === selectedVenueId}
                    onSelect={handleSelectCard}
                    onOpenDetail={handleOpenDetail}
                    onHoverChange={setHoveredVenueId}
                  />
                ))}

                {/* Subtle community prompt at end of list */}
                <footer className="pt-2 pb-4 text-center text-xs text-[#636C77]">
                  <p>
                    รู้จักร้านเล่น D&amp;D หรือ TRPG ที่ยังไม่อยู่ในแผนที่นี้ไหม?{' '}
                    <a
                      href={APP_CONFIG.SUBMIT_VENUE_FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={
                        submitPlaceholder
                          ? 'ตั้งค่าลิงก์ Google Form จริงได้ที่ src/config.ts'
                          : undefined
                      }
                      className="font-semibold text-[#8C5105] hover:text-[#1C2128] underline"
                    >
                      ช่วยส่งข้อมูลร้านเพิ่มเติม
                    </a>
                  </p>
                </footer>
              </>
            )}
          </div>
        </section>

        {/* Right column: Interactive Leaflet map */}
        <section
          aria-label="แผนที่ตำแหน่งร้าน"
          className={`${
            mobileView === 'map' ? 'flex' : 'hidden'
          } lg:flex flex-col relative flex-1 min-h-0 overflow-hidden`}
        >
          {/* Mobile-only compact filter toggle bar above map */}
          <div className="lg:hidden shrink-0 bg-[#EFECE3] border-b border-[#DDD6C7]">
            <div className="px-4 py-1.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMobileMapFiltersOpen((prev) => !prev)}
                aria-expanded={mobileMapFiltersOpen}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-[#FFFFFF] border border-[#C9BFA9] text-xs font-semibold text-[#1C2128] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  ตัวกรอง{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
              </button>

              <span className="text-xs text-[#525B66] tabular-nums">
                แสดง {filteredVenues.length} หมุดบนแผนที่
              </span>
            </div>

            {mobileMapFiltersOpen && (
              <FilterBar
                filters={filters}
                provinces={provinces}
                systems={systems}
                onChange={setFilters}
                onReset={handleResetFilters}
              />
            )}
          </div>

          <div className="relative flex-1 min-h-0">
            <VenueMap
              venues={filteredVenues}
              selectedVenueId={selectedVenueId}
              hoveredVenueId={hoveredVenueId}
              isVisible={mobileView === 'map'}
              onSelectVenue={handleSelectMapPin}
            />
          </div>
        </section>

        {/* Detail drawer mounted outside hidden mobile map pane so List-view taps open it cleanly */}
        <VenueDetailDrawer venue={drawerVenue} onClose={handleCloseDrawer} />
      </main>
    </div>
  );
}

export default App;
