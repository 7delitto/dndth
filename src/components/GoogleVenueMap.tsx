import { useEffect, useRef, useState } from 'react';
import { CalendarClock, Crosshair, Globe, Loader2, Moon, Sun } from 'lucide-react';
import { APP_CONFIG } from '../config';
import { getVenueInitials, type UserCoordinates } from '../lib/venueHelpers';
import type { Venue } from '../types/venue';

const MAP_THEME_STORAGE_KEY = 'dndth_map_theme_v1';
type MapTheme = 'light' | 'dark';

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    google?: any;
    __dndthGoogleMapsPromise?: Promise<any>;
  }
}

const GOOGLE_LIGHT_STYLE = [
  { elementType: 'geometry', stylers: [{ saturation: -42 }, { lightness: 6 }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5c6675' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f4f0' }] },
  { featureType: 'road.highway', elementType: 'geometry.fill', stylers: [{ color: '#e4dfd4' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#cdc6b8' }] },
  { featureType: 'road.arterial', elementType: 'geometry.fill', stylers: [{ color: '#f2f0eb' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cad7e3' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#dce4d7' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.attraction', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.government', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.medical', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.place_of_worship', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.school', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.sports_complex', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
];

const GOOGLE_DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#181e28' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#13171d' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8b97a8' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.attraction', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.government', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.medical', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.place_of_worship', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.school', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.sports_complex', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#242d3b' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#313d50' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#b4bcc8' }] },
  { featureType: 'transit.station', elementType: 'labels.text.fill', stylers: [{ color: '#7dd3fc' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#10151d' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#172521' }] },
];

function loadGoogleMapsApi(apiKey: string): Promise<any> {
  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }
  if (window.__dndthGoogleMapsPromise) {
    return window.__dndthGoogleMapsPromise;
  }

  window.__dndthGoogleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly&language=th&region=TH`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps API failed to initialize'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });

  return window.__dndthGoogleMapsPromise;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

interface GoogleVenueMapProps {
  apiKey: string;
  venues: Venue[];
  selectedVenueId: string | null;
  hoveredVenueId: string | null;
  activeProvince: string;
  userLocation: UserCoordinates | null;
  isLocating: boolean;
  locationNotice?: string;
  onSelectVenue: (venue: Venue) => void;
  onRequestLocation: () => void;
}

export function GoogleVenueMap({
  apiKey,
  venues,
  selectedVenueId,
  hoveredVenueId,
  activeProvince,
  userLocation,
  isLocating,
  locationNotice,
  onSelectVenue,
  onRequestLocation,
}: GoogleVenueMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const userOverlayRef = useRef<any>(null);
  const hasAutoFocusedUserRef = useRef(false);
  const onSelectRef = useRef(onSelectVenue);
  const [mapsReady, setMapsReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState<number>(APP_CONFIG.DEFAULT_MAP_ZOOM);
  const [mapTheme, setMapTheme] = useState<MapTheme>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem(MAP_THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    onSelectRef.current = onSelectVenue;
  }, [onSelectVenue]);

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

  // Initialize Google Map
  useEffect(() => {
    let active = true;

    loadGoogleMapsApi(apiKey)
      .then((gmaps) => {
        if (!active || !containerRef.current || mapRef.current) return;

        const map = new gmaps.Map(containerRef.current, {
          center: {
            lat: APP_CONFIG.DEFAULT_MAP_CENTER[0],
            lng: APP_CONFIG.DEFAULT_MAP_CENTER[1],
          },
          zoom: APP_CONFIG.DEFAULT_MAP_ZOOM,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          clickableIcons: false,
          zoomControl: true,
          styles: mapTheme === 'dark' ? GOOGLE_DARK_STYLE : GOOGLE_LIGHT_STYLE,
        });

        mapRef.current = map;
        map.addListener('zoom_changed', () => {
          const z = map.getZoom();
          if (typeof z === 'number') setMapZoom(z);
        });
        setMapsReady(true);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'โหลด Google Maps ไม่สำเร็จ');
      });

    return () => {
      active = false;
    };
  }, [apiKey]);

  // Apply light/dark theme to Google Map
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setOptions({
      styles: mapTheme === 'dark' ? GOOGLE_DARK_STYLE : GOOGLE_LIGHT_STYLE,
    });
  }, [mapTheme]);

  // Render & auto-zoom to user location
  useEffect(() => {
    const map = mapRef.current;
    const gmaps = window.google?.maps;
    if (!mapsReady || !map || !gmaps || !userLocation) return;

    if (userOverlayRef.current) {
      userOverlayRef.current.setMap(null);
      userOverlayRef.current = null;
    }

    const currentUserLoc = userLocation;

    class UserDotOverlay extends gmaps.OverlayView {
      private div: HTMLDivElement | null = null;
      private pos = new gmaps.LatLng(currentUserLoc.lat, currentUserLoc.lng);

      onAdd() {
        const el = document.createElement('div');
        el.className = 'dndth-user-dot';
        el.style.position = 'absolute';
        this.div = el;
        this.getPanes()?.overlayMouseTarget.appendChild(el);
      }

      draw() {
        if (!this.div) return;
        const proj = this.getProjection();
        const pt = proj?.fromLatLngToDivPixel(this.pos);
        if (pt) {
          this.div.style.left = `${pt.x}px`;
          this.div.style.top = `${pt.y}px`;
        }
      }

      onRemove() {
        this.div?.parentNode?.removeChild(this.div);
        this.div = null;
      }
    }

    const overlay = new UserDotOverlay();
    overlay.setMap(map);
    userOverlayRef.current = overlay;

    if (!hasAutoFocusedUserRef.current && !selectedVenueId) {
      hasAutoFocusedUserRef.current = true;
      map.panTo({ lat: userLocation.lat, lng: userLocation.lng });
      map.setZoom(12);
    }
  }, [mapsReady, userLocation, selectedVenueId]);

  // Render custom HTML logo pin overlays on Google Maps
  useEffect(() => {
    const map = mapRef.current;
    const gmaps = window.google?.maps;
    if (!mapsReady || !map || !gmaps) return;

    for (const old of overlaysRef.current) {
      old.setMap(null);
    }
    overlaysRef.current = [];

    for (const venue of venues) {
      const isSelected = venue.id === selectedVenueId;
      const isHovered = venue.id === hoveredVenueId;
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

      class VenuePinOverlay extends gmaps.OverlayView {
        private div: HTMLDivElement | null = null;
        private pos = new gmaps.LatLng(venue.lat, venue.lng);

        onAdd() {
          const el = document.createElement('div');
          el.style.position = 'absolute';
          el.style.zIndex = isSelected ? '100' : isHovered ? '70' : '10';
          el.innerHTML = `<div class="dndth-logo-pin ${stateClasses}"><div class="dndth-logo-pin__frame">${innerLogo}</div><span class="dndth-logo-pin__anchor" aria-hidden="true"></span><span class="dndth-logo-pin__caption">${safeName}</span></div>`;
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            onSelectRef.current(venue);
          });
          this.div = el;
          this.getPanes()?.overlayMouseTarget.appendChild(el);
        }

        draw() {
          if (!this.div) return;
          const proj = this.getProjection();
          const pt = proj?.fromLatLngToDivPixel(this.pos);
          if (pt) {
            this.div.style.left = `${pt.x}px`;
            this.div.style.top = `${pt.y}px`;
          }
        }

        onRemove() {
          this.div?.parentNode?.removeChild(this.div);
          this.div = null;
        }
      }

      const overlay = new VenuePinOverlay();
      overlay.setMap(map);
      overlaysRef.current.push(overlay);
    }
  }, [mapsReady, venues, selectedVenueId, hoveredVenueId]);

  // Fit bounds when province filter changes
  useEffect(() => {
    const map = mapRef.current;
    const gmaps = window.google?.maps;
    if (!mapsReady || !map || !gmaps || activeProvince === 'all' || venues.length === 0) return;

    if (venues.length === 1) {
      map.panTo({ lat: venues[0].lat, lng: venues[0].lng });
      map.setZoom(14);
      return;
    }

    const bounds = new gmaps.LatLngBounds();
    for (const v of venues) {
      bounds.extend({ lat: v.lat, lng: v.lng });
    }
    map.fitBounds(bounds, 72);
  }, [mapsReady, activeProvince, venues]);

  // Pan to selected venue
  useEffect(() => {
    const map = mapRef.current;
    if (!mapsReady || !map || !selectedVenueId) return;
    const venue = venues.find((v) => v.id === selectedVenueId);
    if (!venue) return;

    map.panTo({ lat: venue.lat, lng: venue.lng });
    if ((map.getZoom() ?? 0) < 14) {
      map.setZoom(14);
    }
  }, [mapsReady, selectedVenueId, venues]);

  const handleLocateMe = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.panTo({ lat: userLocation.lat, lng: userLocation.lng });
      mapRef.current.setZoom(13);
    }
    onRequestLocation();
  };

  const handleFitAll = () => {
    const map = mapRef.current;
    const gmaps = window.google?.maps;
    if (!map || !gmaps || venues.length === 0) return;

    if (venues.length === 1) {
      map.panTo({ lat: venues[0].lat, lng: venues[0].lng });
      map.setZoom(14);
      return;
    }

    const bounds = new gmaps.LatLngBounds();
    for (const v of venues) {
      bounds.extend({ lat: v.lat, lng: v.lng });
    }
    map.fitBounds(bounds, 72);
  };

  return (
    <div
      className={`relative isolate w-full h-full bg-[#1A2029] ${
        mapTheme === 'dark' ? 'dndth-map--dark' : 'dndth-map--light'
      } ${mapZoom < 13 ? 'dndth-map--compact-pins' : ''}`}
    >
      <div
        ref={containerRef}
        className="w-full h-full"
        role="region"
        aria-label="แผนที่ Google Maps ตำแหน่งร้าน D&D และ TRPG ในประเทศไทย"
      />

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#171C24] p-6 text-center">
          <div className="max-w-sm rounded-xl bg-[#212834] border border-[#6B4D1D] p-5 text-xs text-[#F2C679] space-y-2">
            <p className="font-bold text-sm text-[#EFECE6]">โหลด Google Maps ไม่สำเร็จ</p>
            <p>{loadError} — ตรวจสอบ Google Maps API Key และโดเมนที่อนุญาตใน Google Cloud Console</p>
          </div>
        </div>
      )}

      {/* Sleek unified floating map toolbar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-[500] flex flex-col items-start gap-2">
        <div className="pointer-events-auto inline-flex items-center p-1 rounded-xl bg-[#13171D]/92 border border-[#2D3646] shadow-[0_6px_18px_rgba(7,10,15,0.42)]">
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 min-h-[38px] lg:min-h-[34px] px-2.5 sm:px-3 rounded-lg hover:bg-[#212834] text-[#EFECE6] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors disabled:opacity-70"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 text-[#38BDF8] animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Crosshair className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
            )}
            <span>{isLocating ? 'กำลังหา...' : 'พื้นที่ของฉัน'}</span>
          </button>

          {venues.length > 0 && (
            <>
              <span className="w-px h-4 bg-[#2D3646] mx-0.5 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={handleFitAll}
                className="inline-flex items-center gap-1.5 min-h-[38px] lg:min-h-[34px] px-2.5 sm:px-3 rounded-lg hover:bg-[#212834] text-[#C6CDD8] hover:text-[#EFECE6] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>ทั้งประเทศ</span>
              </button>
            </>
          )}

          <span className="w-px h-4 bg-[#2D3646] mx-0.5 shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={handleToggleMapTheme}
            className="inline-flex items-center gap-1.5 min-h-[38px] lg:min-h-[34px] px-2.5 sm:px-3 rounded-lg hover:bg-[#212834] text-[#EFECE6] text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
            title={mapTheme === 'light' ? 'สลับเป็นแผนที่เข้ม' : 'สลับเป็นแผนที่สว่าง'}
          >
            {mapTheme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#D98A1C] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">แผนที่เข้ม</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#D98A1C] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">แผนที่สว่าง</span>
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

      {/* Discreet desktop-only hint at bottom-left */}
      <div className="pointer-events-none hidden lg:flex absolute bottom-5 left-3.5 z-[500]">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#13171D]/88 border border-[#2D3646] text-[#C6CDD8] text-[11px] font-medium shadow-[0_6px_16px_rgba(7,10,15,0.38)]">
          <CalendarClock className="w-3.5 h-3.5 text-[#D98A1C] shrink-0" aria-hidden="true" />
          <span>ทุกร้านแนะนำจองล่วงหน้า · คลิกหมุดเพื่อดูรายละเอียด</span>
        </div>
      </div>
    </div>
  );
}
