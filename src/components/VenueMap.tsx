import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CalendarClock, Crosshair, Globe, Loader2, Moon, Sun } from 'lucide-react';
import { APP_CONFIG } from '../config';
import { getVenueInitials, type UserCoordinates } from '../lib/venueHelpers';
import type { Venue } from '../types/venue';

const MAP_THEME_STORAGE_KEY = 'dndth_map_theme_v1';
type MapTheme = 'light' | 'dark';

interface VenueMapProps {
  venues: Venue[];
  selectedVenueId: string | null;
  hoveredVenueId: string | null;
  activeProvince: string;
  userLocation: UserCoordinates | null;
  isLocating: boolean;
  locationNotice?: string;
  isVisible: boolean;
  onSelectVenue: (venue: Venue) => void;
  onRequestLocation: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createLogoPinIcon(
  venue: Venue,
  isSelected: boolean,
  isHovered: boolean,
  offsetX: number,
  offsetY: number,
): L.DivIcon {
  const stateClasses = [
    venue.status === 'closed' ? 'dndth-logo-pin--closed' : '',
    isSelected ? 'dndth-logo-pin--selected' : '',
    isHovered ? 'dndth-logo-pin--hovered' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const initials = escapeHtml(getVenueInitials(venue.name));
  const safeName = escapeHtml(venue.name);
  const safeLogo = venue.logo_url ? escapeHtml(venue.logo_url) : '';

  const innerLogo = safeLogo
    ? `<img class="dndth-logo-pin__img" src="${safeLogo}" alt="${safeName}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span class="dndth-logo-pin__fallback" style="display:none;">${initials}</span>`
    : `<span class="dndth-logo-pin__fallback">${initials}</span>`;

  const offsetStyle =
    offsetX !== 0 || offsetY !== 0
      ? ` style="margin-left:${offsetX}px;margin-top:${offsetY}px;"`
      : '';

  return L.divIcon({
    className: 'dndth-marker-wrapper',
    html: `<div class="dndth-logo-pin ${stateClasses}"${offsetStyle}><div class="dndth-logo-pin__frame">${innerLogo}</div><span class="dndth-logo-pin__caption">${safeName}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: 'dndth-user-marker',
    html: '<div class="dndth-user-dot"></div>',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function VenueMap({
  venues,
  selectedVenueId,
  hoveredVenueId,
  activeProvince,
  userLocation,
  isLocating,
  locationNotice,
  isVisible,
  onSelectVenue,
  onRequestLocation,
}: VenueMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const hasAutoFocusedUserRef = useRef(false);
  const onSelectRef = useRef(onSelectVenue);
  const [currentZoom, setCurrentZoom] = useState<number>(APP_CONFIG.DEFAULT_MAP_ZOOM);
  const [mapTheme, setMapTheme] = useState<MapTheme>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(MAP_THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const handleToggleMapTheme = () => {
    setMapTheme((prev) => {
      const next: MapTheme = prev === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(MAP_THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    onSelectRef.current = onSelectVenue;
  }, [onSelectVenue]);

  // Initialize Leaflet map once with free OpenStreetMap tiles (dark-styled via CSS)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: APP_CONFIG.DEFAULT_MAP_CENTER,
      zoom: APP_CONFIG.DEFAULT_MAP_ZOOM,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    }).addTo(map);

    const handleZoom = () => {
      setCurrentZoom(map.getZoom());
    };
    map.on('zoomend', handleZoom);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      map.off('zoomend', handleZoom);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Revalidate map size when switching to Map tab on mobile
  useEffect(() => {
    const map = mapRef.current;
    if (!isVisible || !map) return;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
      const size = map.getSize();
      if (size.x < 120 || size.y < 120) return;

      if (selectedVenueId) {
        const selected = venues.find((v) => v.id === selectedVenueId);
        if (selected) {
          map.setView([selected.lat, selected.lng], 13, { animate: false });
          return;
        }
      }

      if (userLocation) {
        map.setView([userLocation.lat, userLocation.lng], 12, { animate: false });
        return;
      }

      if (activeProvince !== 'all' && venues.length > 0) {
        if (venues.length === 1) {
          map.setView([venues[0].lat, venues[0].lng], 13, { animate: false });
        } else {
          const bounds = L.latLngBounds(
            venues.map((v) => [v.lat, v.lng] as [number, number]),
          );
          map.fitBounds(bounds, { padding: [76, 76], maxZoom: 13, animate: false });
        }
      }
    }, 80);

    return () => window.clearTimeout(timer);
  }, [isVisible, venues, selectedVenueId, userLocation, activeProvince]);

  // Render & auto-zoom to user's current area on first geolocation success
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserLocationIcon(),
        zIndexOffset: 500,
        title: 'ตำแหน่งของคุณ',
      }).addTo(map);
    }

    const size = map.getSize();
    if (size.x >= 120 && size.y >= 120 && !hasAutoFocusedUserRef.current && !selectedVenueId) {
      hasAutoFocusedUserRef.current = true;
      map.flyTo([userLocation.lat, userLocation.lng], 12, { duration: 0.6 });
    }
  }, [userLocation, selectedVenueId]);

  // Sync logo pins whenever filtered venues, selection, hover, or zoom change
  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    // Only separate overlapping pins when zoomed way out (< 11); at city/street zoom keep exact coordinates
    const shouldSeparate = currentZoom < 11;
    const placedPoints: Array<{ x: number; y: number }> = [];
    const ordered = [...venues].sort((a, b) => b.lat - a.lat);

    for (const venue of ordered) {
      const isSelected = venue.id === selectedVenueId;
      const isHovered = venue.id === hoveredVenueId;

      let offsetX = 0;
      let offsetY = 0;

      if (shouldSeparate) {
        const pt = map.latLngToLayerPoint([venue.lat, venue.lng]);
        for (const prev of placedPoints) {
          if (Math.abs(pt.x + offsetX - prev.x) < 130 && Math.abs(pt.y + offsetY - prev.y) < 88) {
            offsetX += 68;
            offsetY += 74;
          }
        }
        placedPoints.push({ x: pt.x + offsetX, y: pt.y + offsetY });
      }

      const marker = L.marker([venue.lat, venue.lng], {
        icon: createLogoPinIcon(venue, isSelected, isHovered, offsetX, offsetY),
        zIndexOffset: isSelected ? 1000 : isHovered ? 700 : 0,
        title: venue.name,
      });

      marker.on('click', () => {
        onSelectRef.current(venue);
      });

      marker.addTo(layer);
    }
  }, [venues, selectedVenueId, hoveredVenueId, currentZoom]);

  // Fit map when user actively picks a specific province filter
  useEffect(() => {
    const map = mapRef.current;
    if (!map || activeProvince === 'all' || venues.length === 0) return;

    const size = map.getSize();
    if (size.x < 120 || size.y < 120) return;

    if (venues.length === 1) {
      map.flyTo([venues[0].lat, venues[0].lng], 13, { duration: 0.5 });
      return;
    }

    const bounds = L.latLngBounds(venues.map((v) => [v.lat, v.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [80, 80], maxZoom: 13 });
  }, [activeProvince, venues]);

  // Smoothly pan to selected venue
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedVenueId) return;

    const size = map.getSize();
    if (size.x < 120 || size.y < 120) return;

    const venue = venues.find((v) => v.id === selectedVenueId);
    if (!venue) return;

    const targetZoom = Math.max(map.getZoom(), 13);
    map.flyTo([venue.lat, venue.lng], targetZoom, {
      duration: 0.45,
    });
  }, [selectedVenueId, venues]);

  const handleLocateMe = () => {
    const map = mapRef.current;
    if (userLocation && map) {
      map.flyTo([userLocation.lat, userLocation.lng], 12, { duration: 0.5 });
    }
    onRequestLocation();
  };

  const handleFitAll = () => {
    const map = mapRef.current;
    if (!map || venues.length === 0) return;

    map.invalidateSize();
    const size = map.getSize();
    if (size.x < 120 || size.y < 120) return;

    if (venues.length === 1) {
      map.flyTo([venues[0].lat, venues[0].lng], 14, { duration: 0.4 });
      return;
    }

    const bounds = L.latLngBounds(venues.map((v) => [v.lat, v.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [80, 80], maxZoom: 13 });
  };

  return (
    <div
      className={`relative isolate w-full h-full ${
        mapTheme === 'dark' ? 'dndth-map--dark bg-[#1A2029]' : 'dndth-map--light bg-[#DCD9D0]'
      }`}
    >
      <div
        ref={containerRef}
        className="w-full h-full"
        role="region"
        aria-label="แผนที่ตำแหน่งร้าน D&D และ TRPG ในประเทศไทย"
      />

      {/* Floating dark-slate map controls */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-[500] flex flex-col items-start gap-2 pr-14">
        <div className="flex flex-wrap items-center gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 min-h-[44px] lg:min-h-[36px] px-3.5 rounded-lg bg-[#13171D]/92 border border-[#2D3646] text-[#EFECE6] text-xs font-medium shadow-[0_6px_18px_rgba(7,10,15,0.35)]">
            <CalendarClock className="w-3.5 h-3.5 text-[#D98A1C] shrink-0" aria-hidden="true" />
            <span>ทุกร้านแนะนำจองล่วงหน้า · แตะโลโก้เพื่อดูรายละเอียด</span>
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="pointer-events-auto inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#1C222C] hover:bg-[#262F3D] border border-[#394457] text-[#EFECE6] text-xs font-semibold shadow-[0_6px_16px_rgba(7,10,15,0.32)] cursor-pointer transition-colors disabled:opacity-70"
            title="ซูมไปยังพื้นที่ที่คุณอยู่ตอนนี้"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 text-[#38BDF8] animate-spin" aria-hidden="true" />
            ) : (
              <Crosshair className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
            )}
            <span>{isLocating ? 'กำลังหาพิกัด...' : 'พื้นที่ของฉัน'}</span>
          </button>

          {venues.length > 0 && (
            <button
              type="button"
              onClick={handleFitAll}
              className="pointer-events-auto inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#1C222C] hover:bg-[#262F3D] border border-[#394457] text-[#C6CDD8] hover:text-[#EFECE6] text-xs font-semibold shadow-[0_6px_16px_rgba(7,10,15,0.32)] cursor-pointer transition-colors"
              title="ดูภาพรวมร้านทั้งหมดทั่วประเทศ"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ดูทั้งประเทศ</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleMapTheme}
            className="pointer-events-auto inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#1C222C] hover:bg-[#262F3D] border border-[#394457] text-[#EFECE6] text-xs font-semibold shadow-[0_6px_16px_rgba(7,10,15,0.32)] cursor-pointer transition-colors"
            title="สลับโทนสีแผนที่ระหว่างสว่างนุ่มตากับโทนเข้ม"
          >
            {mapTheme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#D98A1C]" aria-hidden="true" />
                <span>แผนที่เข้ม</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#D98A1C]" aria-hidden="true" />
                <span>แผนที่สว่าง</span>
              </>
            )}
          </button>
        </div>

        {locationNotice && (
          <div
            role="status"
            className="pointer-events-auto px-3 py-1.5 rounded-lg bg-[#2B2317]/95 border border-[#6B4D1D] text-[11px] font-medium text-[#F2C679] shadow-[0_6px_16px_rgba(7,10,15,0.45)]"
          >
            {locationNotice}
          </div>
        )}
      </div>
    </div>
  );
}
