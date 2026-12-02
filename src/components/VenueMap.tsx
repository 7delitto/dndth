import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CalendarClock, LocateFixed } from 'lucide-react';
import { APP_CONFIG } from '../config';
import { getVenueInitials } from '../lib/venueHelpers';
import type { Venue } from '../types/venue';

interface VenueMapProps {
  venues: Venue[];
  selectedVenueId: string | null;
  hoveredVenueId: string | null;
  isVisible: boolean;
  onSelectVenue: (venue: Venue) => void;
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

export function VenueMap({
  venues,
  selectedVenueId,
  hoveredVenueId,
  isVisible,
  onSelectVenue,
}: VenueMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectVenue);
  const [currentZoom, setCurrentZoom] = useState<number>(APP_CONFIG.DEFAULT_MAP_ZOOM);

  useEffect(() => {
    onSelectRef.current = onSelectVenue;
  }, [onSelectVenue]);

  // Initialize Leaflet map once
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
    };
  }, []);

  // Revalidate map dimensions and fit bounds when becoming visible on mobile
  useEffect(() => {
    const map = mapRef.current;
    if (!isVisible || !map) return;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
      const size = map.getSize();
      if (size.x < 120 || size.y < 120 || venues.length === 0) return;

      if (selectedVenueId) {
        const selected = venues.find((v) => v.id === selectedVenueId);
        if (selected) {
          map.setView([selected.lat, selected.lng], 13, { animate: false });
          return;
        }
      }

      if (venues.length === 1) {
        map.setView([venues[0].lat, venues[0].lng], 14, { animate: false });
      } else {
        const bounds = L.latLngBounds(
          venues.map((v) => [v.lat, v.lng] as [number, number]),
        );
        map.fitBounds(bounds, { padding: [76, 76], maxZoom: 13, animate: false });
      }
    }, 80);

    return () => window.clearTimeout(timer);
  }, [isVisible, venues, selectedVenueId]);

  // Sync logo pins whenever filtered venues, selection, hover, or zoom change
  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    // Gently separate overlapping logo pins at country-level zoom
    const placedPoints: Array<{ x: number; y: number }> = [];
    const ordered = [...venues].sort((a, b) => b.lat - a.lat);

    for (const venue of ordered) {
      const isSelected = venue.id === selectedVenueId;
      const isHovered = venue.id === hoveredVenueId;

      let offsetX = 0;
      let offsetY = 0;
      const pt = map.latLngToLayerPoint([venue.lat, venue.lng]);

      for (const prev of placedPoints) {
        if (Math.abs(pt.x + offsetX - prev.x) < 130 && Math.abs(pt.y + offsetY - prev.y) < 88) {
          offsetX += 68;
          offsetY += 74;
        }
      }
      placedPoints.push({ x: pt.x + offsetX, y: pt.y + offsetY });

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

  // Fit bounds whenever the filtered venue set changes
  const venueIdsKey = venues.map((v) => v.id).join('|');
  useEffect(() => {
    const map = mapRef.current;
    if (!map || venues.length === 0) return;

    map.invalidateSize();
    const size = map.getSize();
    if (size.x < 120 || size.y < 120) return;

    if (venues.length === 1) {
      map.setView([venues[0].lat, venues[0].lng], 14, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(venues.map((v) => [v.lat, v.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [80, 80], maxZoom: 13 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venueIdsKey]);

  // Smoothly pan to selected venue or refit all when cleared
  useEffect(() => {
    const map = mapRef.current;
    if (!map || venues.length === 0) return;

    const size = map.getSize();
    if (size.x < 120 || size.y < 120) return;

    if (!selectedVenueId) {
      if (venues.length === 1) {
        map.flyTo([venues[0].lat, venues[0].lng], 14, { duration: 0.4 });
      } else {
        const bounds = L.latLngBounds(
          venues.map((v) => [v.lat, v.lng] as [number, number]),
        );
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 13 });
      }
      return;
    }

    const venue = venues.find((v) => v.id === selectedVenueId);
    if (!venue) return;

    const targetZoom = Math.max(map.getZoom(), 13);
    map.flyTo([venue.lat, venue.lng], targetZoom, {
      duration: 0.45,
    });
  }, [selectedVenueId, venues]);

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
    <div className="relative isolate w-full h-full">
      <div
        ref={containerRef}
        className="w-full h-full"
        role="region"
        aria-label="แผนที่ตำแหน่งร้าน D&D และ TRPG ในประเทศไทย"
      />

      {/* Floating dark-slate map bar */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-[500] flex flex-wrap items-center gap-2 pr-14">
        <div className="pointer-events-auto inline-flex items-center gap-2 min-h-[44px] lg:min-h-[36px] px-3.5 rounded-lg bg-[#1C2128]/95 text-[#F9F7F2] text-xs font-medium shadow-[0_6px_18px_rgba(28,33,40,0.22)]">
          <CalendarClock className="w-3.5 h-3.5 text-[#D98A1C] shrink-0" aria-hidden="true" />
          <span>ทุกร้านแนะนำจองล่วงหน้า · แตะโลโก้เพื่อดูรายละเอียด</span>
        </div>

        {venues.length > 0 && (
          <button
            type="button"
            onClick={handleFitAll}
            className="pointer-events-auto inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#FFFFFF] hover:bg-[#F5F2EB] text-[#1C2128] text-xs font-semibold shadow-[0_4px_12px_rgba(28,33,40,0.16)] cursor-pointer transition-colors"
            title="แสดงหมุดร้านทั้งหมดในมุมมองเดียว"
          >
            <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ดูทั้งหมด</span>
          </button>
        )}
      </div>
    </div>
  );
}
