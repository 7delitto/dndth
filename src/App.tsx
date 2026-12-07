import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Plus,
  RotateCcw,
  SearchX,
} from 'lucide-react';
import { AdminApprovalModal } from './components/AdminApprovalModal';
import { FilterBar } from './components/FilterBar';
import { GoogleVenueMap } from './components/GoogleVenueMap';
import { Header } from './components/Header';
import { MobileViewToggle, type MobileView } from './components/MobileViewToggle';
import { VenueCard } from './components/VenueCard';
import { VenueDetailDrawer } from './components/VenueDetailDrawer';
import { VenueEditorModal } from './components/VenueEditorModal';
import { VenueMap } from './components/VenueMap';
import { APP_CONFIG } from './config';
import localVenuesData from './data/venues.json';
import {
  approveCloudSubmission,
  deleteCloudVenue,
  fetchCloudPending,
  fetchCloudVenues,
  importCloudVenues,
  rejectCloudSubmission,
  saveCloudAdminWebhook,
  saveCloudVenue,
  submitCloudPending,
  testCloudAdminNotification,
  verifyCloudAdminPin,
} from './lib/apiClient';
import { loadVenues } from './lib/csvLoader';
import {
  calculateDistanceKm,
  countActiveFilters,
  filterVenues,
  getUniqueProvinces,
  getUniqueSystems,
  type UserCoordinates,
} from './lib/venueHelpers';
import {
  approvePendingSubmission,
  countLocalEdits,
  deleteVenueOverride,
  enqueuePendingSubmission,
  exportVenuesJsonDownload,
  mergeVenuesWithLocalEdits,
  readPendingSubmissions,
  rejectPendingSubmission,
  saveVenueOverride,
  type PendingSubmission,
} from './lib/venueStore';
import type { Venue, VenueFilters } from './types/venue';

const INITIAL_FILTERS: VenueFilters = {
  query: '',
  province: 'all',
  hasGmOnly: false,
  privateRoomOnly: false,
  hasParkingOnly: false,
  system: 'all',
  showClosed: false,
};

function VenueListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="กำลังโหลดรายชื่อร้าน">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="rounded-xl bg-[#212834] border border-[#2D3646] p-4 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-5 w-3/5 rounded bg-[#2A3342]" />
            <div className="h-5 w-24 rounded bg-[#181D26]" />
          </div>
          <div className="h-4 w-1/2 rounded bg-[#181D26]" />
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-md bg-[#181D26]" />
            <div className="h-6 w-24 rounded-md bg-[#181D26]" />
            <div className="h-6 w-16 rounded-md bg-[#181D26]" />
          </div>
          <div className="h-10 w-full rounded-lg bg-[#2A3342]" />
        </div>
      ))}
    </div>
  );
}

export function App() {
  const [baseVenues, setBaseVenues] = useState<Venue[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [dataSource, setDataSource] = useState<'cloud' | 'sheets' | 'local'>('local');
  const [localEditCount, setLocalEditCount] = useState<number>(() => countLocalEdits());
  const [fallbackNotice, setFallbackNotice] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<VenueFilters>(INITIAL_FILTERS);
  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(null);
  const [hoveredVenueId, setHoveredVenueId] = useState<string | null>(null);
  const [drawerVenueId, setDrawerVenueId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<MobileView>('map');
  const [mobileMapFiltersOpen, setMobileMapFiltersOpen] = useState(false);

  // Built-in Add / Edit Venue Modal & Admin Approval Queue state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminPin, setAdminPin] = useState<string | null>(null);
  const isAdmin = adminPin !== null;
  const [pendingSubmissions, setPendingSubmissions] = useState<PendingSubmission[]>(() =>
    readPendingSubmissions(),
  );
  const [cloudPendingCount, setCloudPendingCount] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Geolocation state
  const [userLocation, setUserLocation] = useState<UserCoordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | undefined>();

  const requestUserLocation = useCallback((silentOnFailure: boolean) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      if (!silentOnFailure) {
        setLocationNotice('เบราว์เซอร์นี้ไม่รองรับการค้นหาพิกัด');
      }
      return;
    }

    setIsLocating(true);
    setLocationNotice(undefined);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        if (!silentOnFailure) {
          if (error.code === error.PERMISSION_DENIED) {
            setLocationNotice('กรุณาอนุญาตการเข้าถึงตำแหน่งในเบราว์เซอร์เพื่อซูมเข้าพื้นที่ของคุณ');
          } else {
            setLocationNotice('ไม่สามารถดึงพิกัดปัจจุบันได้ แสดงแผนที่โซนกรุงเทพฯ แทน');
          }
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 300000,
      },
    );
  }, []);

  // Load venues from Cloudflare KV API first, falling back to Google Sheets / local venues.json
  useEffect(() => {
    const controller = new AbortController();

    async function initVenues() {
      try {
        const cloud = await fetchCloudVenues(controller.signal);
        if (cloud) {
          setVenues(cloud.venues);
          setBaseVenues(cloud.venues);
          setCloudPendingCount(cloud.pendingCount);
          setDataSource('cloud');
          return;
        }

        const result = await loadVenues(controller.signal);
        setBaseVenues(result.venues);
        setVenues(mergeVenuesWithLocalEdits(result.venues));
        setDataSource(result.source);
        setFallbackNotice(result.fallbackNotice);
        setLocalEditCount(countLocalEdits());
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setFallbackNotice('เกิดข้อผิดพลาดระหว่างโหลดข้อมูลร้าน');
      } finally {
        setIsLoading(false);
      }
    }

    void initVenues();
    requestUserLocation(true);

    return () => controller.abort();
  }, [requestUserLocation]);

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

  const distanceMap = useMemo(() => {
    const map = new Map<string, number>();
    if (!userLocation) return map;
    for (const venue of venues) {
      map.set(venue.id, calculateDistanceKm(userLocation, { lat: venue.lat, lng: venue.lng }));
    }
    return map;
  }, [venues, userLocation]);

  const filteredVenues = useMemo(() => {
    const matched = filterVenues(venues, filters);
    if (!userLocation) return matched;
    return [...matched].sort((a, b) => {
      const distA = distanceMap.get(a.id) ?? Number.POSITIVE_INFINITY;
      const distB = distanceMap.get(b.id) ?? Number.POSITIVE_INFINITY;
      return distA - distB;
    });
  }, [venues, filters, userLocation, distanceMap]);

  const drawerVenue = useMemo(
    () => venues.find((v) => v.id === drawerVenueId) ?? null,
    [venues, drawerVenueId],
  );

  const activeFilterCount = countActiveFilters(filters);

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

  const handleOpenAddModal = useCallback(() => {
    setEditingVenue(null);
    setEditorOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((venue: Venue) => {
    setEditingVenue(venue);
    setEditorOpen(true);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4500);
  }, []);

  const handleVerifyAdminPin = useCallback(
    async (pin: string): Promise<boolean> => {
      if (dataSource === 'cloud') {
        const res = await verifyCloudAdminPin(pin);
        if (res.ok) {
          setAdminPin(pin);
          setPendingSubmissions(res.pending);
          setCloudPendingCount(res.pending.length);
          return true;
        }
        return false;
      }

      if (pin === APP_CONFIG.ADMIN_PIN) {
        setAdminPin(pin);
        setPendingSubmissions(readPendingSubmissions());
        return true;
      }
      return false;
    },
    [dataSource],
  );

  const handleOpenAdminModal = useCallback(() => {
    setAdminModalOpen(true);
    if (dataSource === 'cloud' && adminPin) {
      void fetchCloudPending(adminPin).then((list) => {
        setPendingSubmissions(list);
        setCloudPendingCount(list.length);
      });
    }
  }, [dataSource, adminPin]);

  const handleSaveVenue = useCallback(
    async (savedVenue: Venue, action: 'create' | 'edit', submittedBy?: string) => {
      if (dataSource === 'cloud') {
        try {
          if (adminPin) {
            const { venues: nextVenues } = await saveCloudVenue(adminPin, savedVenue);
            setVenues(nextVenues);
            setBaseVenues(nextVenues);
            setSelectedVenueId(savedVenue.id);
            setDrawerVenueId(savedVenue.id);
            setEditorOpen(false);
            showToast(`บันทึก "${savedVenue.name}" อัปเดตทุกเครื่องเรียบร้อยแล้ว`);
            return;
          }

          const { pendingCount } = await submitCloudPending(savedVenue, action, submittedBy);
          setCloudPendingCount(pendingCount);
          setEditorOpen(false);
          showToast(
            `ส่งคำขอ "${savedVenue.name}" เรียบร้อยแล้ว — รอแอดมินตรวจสอบและอนุมัติก่อนแสดงบนหน้าเว็บ`,
          );
          return;
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึก');
          return;
        }
      }

      if (adminPin) {
        saveVenueOverride(savedVenue);
        const nextVenues = mergeVenuesWithLocalEdits(baseVenues);
        setVenues(nextVenues);
        setLocalEditCount(countLocalEdits());
        setSelectedVenueId(savedVenue.id);
        setDrawerVenueId(savedVenue.id);
        setEditorOpen(false);
        showToast(`บันทึก "${savedVenue.name}" ขึ้นหน้าเว็บเรียบร้อยแล้ว`);
        return;
      }

      enqueuePendingSubmission(savedVenue, action, submittedBy);
      setPendingSubmissions(readPendingSubmissions());
      setEditorOpen(false);
      showToast(
        `ส่งคำขอ "${savedVenue.name}" เรียบร้อยแล้ว — รอแอดมินตรวจสอบและอนุมัติก่อนแสดงบนหน้าเว็บ`,
      );
    },
    [baseVenues, dataSource, adminPin, showToast],
  );

  const handleApproveSubmission = useCallback(
    async (submissionId: string) => {
      if (dataSource === 'cloud' && adminPin) {
        try {
          const res = await approveCloudSubmission(adminPin, submissionId);
          setVenues(res.venues);
          setBaseVenues(res.venues);
          setPendingSubmissions(res.pending);
          setCloudPendingCount(res.pending.length);
          setSelectedVenueId(res.approvedVenue.id);
          setDrawerVenueId(res.approvedVenue.id);
          showToast(`อนุมัติ "${res.approvedVenue.name}" อัปเดตทุกเครื่องเรียบร้อยแล้ว`);
        } catch {
          showToast('อนุมัติคำขอไม่สำเร็จ');
        }
        return;
      }

      const approved = approvePendingSubmission(submissionId);
      setPendingSubmissions(readPendingSubmissions());
      if (approved) {
        setVenues(mergeVenuesWithLocalEdits(baseVenues));
        setLocalEditCount(countLocalEdits());
        setSelectedVenueId(approved.id);
        setDrawerVenueId(approved.id);
        showToast(`อนุมัติ "${approved.name}" ขึ้นหน้าเว็บเรียบร้อยแล้ว`);
      }
    },
    [baseVenues, dataSource, adminPin, showToast],
  );

  const handleRejectSubmission = useCallback(
    async (submissionId: string) => {
      if (dataSource === 'cloud' && adminPin) {
        try {
          const res = await rejectCloudSubmission(adminPin, submissionId);
          setPendingSubmissions(res.pending);
          setCloudPendingCount(res.pending.length);
          showToast('ลบคำขอออกจากคิวรออนุมัติแล้ว');
        } catch {
          showToast('ลบคำขอไม่สำเร็จ');
        }
        return;
      }

      rejectPendingSubmission(submissionId);
      setPendingSubmissions(readPendingSubmissions());
      showToast('ลบคำขอออกจากคิวรออนุมัติแล้ว');
    },
    [dataSource, adminPin, showToast],
  );

  const handleSyncSeedVenues = useCallback(async () => {
    const seedVenues = localVenuesData as Venue[];
    if (dataSource === 'cloud' && adminPin) {
      try {
        const res = await importCloudVenues(adminPin, seedVenues);
        setVenues(res.venues);
        setBaseVenues(res.venues);
        showToast(`ซิงก์ร้านทั้งหมด ${res.importedCount} ร้านเข้าฐานข้อมูลออนไลน์เรียบร้อยแล้ว`);
      } catch {
        showToast('ซิงก์ข้อมูลร้านไม่สำเร็จ กรุณาลองใหม่');
      }
      return;
    }

    setBaseVenues(seedVenues);
    setVenues(mergeVenuesWithLocalEdits(seedVenues));
    showToast(`ซิงก์ร้านทั้งหมด ${seedVenues.length} ร้านเรียบร้อยแล้ว`);
  }, [dataSource, adminPin, showToast]);

  const handleSaveWebhook = useCallback(
    async (webhookUrl: string) => {
      if (!adminPin) return;
      try {
        await saveCloudAdminWebhook(adminPin, webhookUrl);
        showToast('บันทึกลิงก์แจ้งเตือน Discord เรียบร้อยแล้ว กด "ทดสอบแจ้งเตือน" ได้เลย');
      } catch {
        showToast('บันทึกลิงก์แจ้งเตือนไม่สำเร็จ');
      }
    },
    [adminPin, showToast],
  );

  const handleTestNotify = useCallback(async () => {
    if (!adminPin) return;
    try {
      const res = await testCloudAdminNotification(adminPin);
      if (res.sent) {
        showToast('ส่งข้อความทดสอบเข้า Discord แล้ว! ลองเช็กในห้อง #dndth ได้เลย');
      } else {
        showToast(`ส่งไม่สำเร็จ (${res.error || `HTTP ${res.status}`})`);
      }
    } catch {
      showToast('ทดสอบแจ้งเตือนไม่สำเร็จ');
    }
  }, [adminPin, showToast]);

  const handleDeleteVenue = useCallback(
    async (venueId: string) => {
      if (dataSource === 'cloud' && adminPin) {
        try {
          const { venues: nextVenues } = await deleteCloudVenue(adminPin, venueId);
          setVenues(nextVenues);
          setBaseVenues(nextVenues);
          if (selectedVenueId === venueId) setSelectedVenueId(null);
          if (drawerVenueId === venueId) setDrawerVenueId(null);
          setEditorOpen(false);
          showToast('ลบร้านออกจากทุกเครื่องเรียบร้อยแล้ว');
        } catch {
          showToast('ลบร้านไม่สำเร็จ');
        }
        return;
      }

      deleteVenueOverride(venueId);
      const nextVenues = mergeVenuesWithLocalEdits(baseVenues);
      setVenues(nextVenues);
      setLocalEditCount(countLocalEdits());
      if (selectedVenueId === venueId) setSelectedVenueId(null);
      if (drawerVenueId === venueId) setDrawerVenueId(null);
      setEditorOpen(false);
    },
    [baseVenues, dataSource, adminPin, selectedVenueId, drawerVenueId, showToast],
  );

  const handleExportJson = useCallback(() => {
    exportVenuesJsonDownload(venues);
  }, [venues]);

  return (
    <div className="h-dvh flex flex-col bg-[#171C24] text-[#EFECE6] overflow-hidden">
      <Header
        totalActiveCount={activeVenueTotal}
        pendingCount={dataSource === 'cloud' ? cloudPendingCount : pendingSubmissions.length}
        isAdmin={isAdmin}
        onOpenEditor={handleOpenAddModal}
        onOpenAdmin={handleOpenAdminModal}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1450] max-w-[92vw] px-4 py-3 rounded-xl bg-[#181D26] border border-[#D98A1C] text-[#EFECE6] text-xs sm:text-sm font-medium shadow-[0_14px_36px_rgba(5,8,14,0.72)] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-[#D98A1C] shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      <MobileViewToggle
        activeView={mobileView}
        resultCount={filteredVenues.length}
        activeFilterCount={activeFilterCount}
        filtersOpen={mobileMapFiltersOpen}
        onChange={handleSwitchMobileView}
        onToggleFilters={() => setMobileMapFiltersOpen((prev) => !prev)}
      />

      <main className="relative flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[468px_1fr] overflow-hidden">
        {/* Left column: Search, filters & venue list */}
        <section
          aria-label="รายชื่อร้าน D&D และ TRPG"
          className={`${
            mobileView === 'list' ? 'flex' : 'hidden'
          } lg:flex flex-col flex-1 min-h-0 bg-[#171C24] lg:border-r lg:border-[#2D3646] overflow-hidden`}
        >
          <FilterBar
            filters={filters}
            provinces={provinces}
            systems={systems}
            onChange={setFilters}
            onReset={handleResetFilters}
          />

          {/* Result summary & source bar */}
          <div className="shrink-0 px-4 sm:px-5 py-2 bg-[#171C24] border-b border-[#252D3B] flex flex-wrap items-center justify-between gap-2 text-xs text-[#97A3B5]">
            <div className="font-medium tabular-nums">
              {isLoading ? (
                'กำลังโหลดรายชื่อร้าน...'
              ) : (
                <>
                  พบ <strong className="text-[#EFECE6]">{filteredVenues.length}</strong> ร้าน
                  {userLocation
                    ? ' · เรียงจากใกล้คุณ'
                    : activeFilterCount > 0
                      ? ' ตามตัวกรองที่เลือก'
                      : ' ที่เปิดให้บริการ'}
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
                    className="rounded border-[#394457] accent-[#D98A1C]"
                  />
                  <span>รวมร้านปิด ({closedVenueTotal})</span>
                </label>
              )}

              <span className="inline-flex items-center gap-1 text-[11px] text-[#97A3B5]">
                <Database className="w-3 h-3" aria-hidden="true" />
                {dataSource === 'cloud'
                  ? 'ฐานข้อมูลออนไลน์ (ซิงก์ทุกเครื่อง)'
                  : localEditCount > 0
                    ? `แก้ไขในเครื่อง (${localEditCount})`
                    : dataSource === 'sheets'
                      ? 'Google Sheets'
                      : 'ฐานข้อมูลตั้งต้น'}
              </span>
            </div>
          </div>

          {fallbackNotice && (
            <div
              role="status"
              className="shrink-0 mx-4 sm:mx-5 mt-3 px-3 py-2 rounded-lg bg-[#2B2317] border border-[#6B4D1D] text-xs text-[#F2C679] flex items-start gap-2"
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
              <div className="rounded-xl bg-[#212834] border border-[#2D3646] p-6 text-center space-y-3">
                <div className="w-11 h-11 mx-auto rounded-full bg-[#181D26] text-[#97A3B5] flex items-center justify-center">
                  <SearchX className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-base font-bold text-[#EFECE6]">
                    ไม่พบร้านที่ตรงกับเงื่อนไขนี้
                  </h2>
                  <p className="text-xs text-[#97A3B5] max-w-[34ch] mx-auto leading-relaxed">
                    ลองล้างตัวกรองบางตัว เช่น ระบบเกมหรือจังหวัด หรือกดเพิ่มร้านใหม่เข้าสู่แผนที่ได้ทันที
                  </p>
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[38px] px-4 rounded-lg bg-[#EAE5DA] hover:bg-[#F5F2EB] text-[#13171D] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>ล้างตัวกรองทั้งหมด</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAddModal}
                    className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[38px] px-4 rounded-lg bg-[#181D26] hover:bg-[#2A3342] border border-[#394457] text-[#EFECE6] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>เพิ่มร้านใหม่</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {filteredVenues.map((venue) => (
                  <VenueCard
                    key={venue.id}
                    venue={venue}
                    distanceKm={distanceMap.get(venue.id)}
                    isSelected={venue.id === selectedVenueId}
                    onSelect={handleSelectCard}
                    onOpenDetail={handleOpenDetail}
                    onEdit={handleOpenEditModal}
                    onHoverChange={setHoveredVenueId}
                  />
                ))}

                {/* Subtle community prompt at end of list */}
                <footer className="pt-2 pb-4 text-center text-xs text-[#97A3B5]">
                  <p>
                    รู้จักร้านเล่น D&amp;D หรือ TRPG ที่ยังไม่อยู่ในแผนที่นี้ไหม?{' '}
                    <button
                      type="button"
                      onClick={handleOpenAddModal}
                      className="font-semibold text-[#F2C679] hover:text-[#EFECE6] underline cursor-pointer"
                    >
                      เพิ่มร้านหรือแก้ไขข้อมูลได้เลย
                    </button>
                  </p>
                </footer>
              </>
            )}
          </div>
        </section>

        {/* Right column: Dark interactive Leaflet map */}
        <section
          aria-label="แผนที่ตำแหน่งร้าน"
          className={`${
            mobileView === 'map' ? 'flex' : 'hidden'
          } lg:flex flex-col relative flex-1 min-h-0 overflow-hidden`}
        >
          {/* Mobile-only expandable filter drawer above map */}
          {mobileMapFiltersOpen && (
            <div className="lg:hidden shrink-0 bg-[#1C222C] border-b border-[#2D3646]">
              <FilterBar
                filters={filters}
                provinces={provinces}
                systems={systems}
                onChange={setFilters}
                onReset={handleResetFilters}
              />
            </div>
          )}

          <div className="relative flex-1 min-h-0">
            {APP_CONFIG.GOOGLE_MAPS_API_KEY.trim() ? (
              <GoogleVenueMap
                apiKey={APP_CONFIG.GOOGLE_MAPS_API_KEY.trim()}
                venues={filteredVenues}
                selectedVenueId={selectedVenueId}
                hoveredVenueId={hoveredVenueId}
                activeProvince={filters.province}
                userLocation={userLocation}
                isLocating={isLocating}
                locationNotice={locationNotice}
                onSelectVenue={handleSelectMapPin}
                onRequestLocation={() => requestUserLocation(false)}
              />
            ) : (
              <VenueMap
                venues={filteredVenues}
                selectedVenueId={selectedVenueId}
                hoveredVenueId={hoveredVenueId}
                activeProvince={filters.province}
                userLocation={userLocation}
                isLocating={isLocating}
                locationNotice={locationNotice}
                isVisible={mobileView === 'map'}
                onSelectVenue={handleSelectMapPin}
                onRequestLocation={() => requestUserLocation(false)}
              />
            )}
          </div>
        </section>

        {/* Detail drawer mounted outside hidden mobile map pane */}
        <VenueDetailDrawer
          venue={drawerVenue}
          distanceKm={drawerVenue ? distanceMap.get(drawerVenue.id) : undefined}
          onClose={handleCloseDrawer}
          onEdit={handleOpenEditModal}
        />
      </main>

      {/* Built-in Add / Edit Venue Modal */}
      <VenueEditorModal
        isOpen={editorOpen}
        isAdmin={isAdmin}
        initialVenue={editingVenue}
        allVenues={venues}
        userLocation={userLocation}
        onClose={() => setEditorOpen(false)}
        onSave={handleSaveVenue}
        onDelete={handleDeleteVenue}
        onExportJson={handleExportJson}
      />

      {/* Admin PIN & Approval Queue Modal */}
      <AdminApprovalModal
        isOpen={adminModalOpen}
        isAdmin={isAdmin}
        pendingItems={pendingSubmissions}
        onClose={() => setAdminModalOpen(false)}
        onVerifyPin={handleVerifyAdminPin}
        onLogout={() => {
          setAdminPin(null);
          setAdminModalOpen(false);
        }}
        onApprove={handleApproveSubmission}
        onReject={handleRejectSubmission}
        onExportJson={handleExportJson}
        onSyncSeedVenues={handleSyncSeedVenues}
        onSaveWebhook={handleSaveWebhook}
        onTestNotify={handleTestNotify}
      />
    </div>
  );
}

export default App;
