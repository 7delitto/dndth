import {
  CalendarClock,
  Car,
  DoorClosed,
  ExternalLink,
  Image as ImageIcon,
  Info,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  Sparkles,
  TrainFront,
  Users,
} from 'lucide-react';
import {
  formatDistanceKm,
  formatVerifiedDate,
  getBookingChannelLabel,
  isSampleVenue,
} from '../lib/venueHelpers';
import type { Venue } from '../types/venue';
import { VenueLogo } from './VenueLogo';

interface VenueCardProps {
  venue: Venue;
  distanceKm?: number;
  isSelected: boolean;
  onSelect: (venue: Venue) => void;
  onOpenDetail: (venue: Venue) => void;
  onEdit: (venue: Venue) => void;
  onHoverChange?: (venueId: string | null) => void;
}

export function VenueCard({
  venue,
  distanceKm,
  isSelected,
  onSelect,
  onOpenDetail,
  onEdit,
  onHoverChange,
}: VenueCardProps) {
  const sample = isSampleVenue(venue);
  const closed = venue.status === 'closed';
  const photos = venue.photos ?? [];

  return (
    <article
      id={`venue-card-${venue.id}`}
      onClick={() => onSelect(venue)}
      onMouseEnter={() => onHoverChange?.(venue.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      className={`rounded-xl bg-[#212834] border transition-colors duration-150 cursor-pointer ${
        isSelected
          ? 'border-[#D98A1C] ring-2 ring-[#D98A1C]/30'
          : 'border-[#2D3646] hover:border-[#4A566B]'
      } ${closed ? 'opacity-75' : ''}`}
    >
      <div className="p-3.5 sm:p-4">
        {/* Title-first ledger header with store logo & anchored freshness stamp */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <VenueLogo
              name={venue.name}
              logoUrl={venue.logo_url}
              size="sm"
              closed={closed}
            />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[#EFECE6] leading-snug tracking-[-0.01em]">
                {venue.name}
              </h2>
              <p className="mt-0.5 flex items-start gap-1.5 text-xs text-[#97A3B5]">
                <MapPin
                  className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#7E8B9E]"
                  aria-hidden="true"
                />
                <span>
                  {venue.district ? `${venue.district} · ` : ''}
                  {venue.province}
                </span>
              </p>
            </div>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-1">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded bg-[#161B23] border border-[#2D3646] text-[11px] font-medium text-[#97A3B5] tabular-nums whitespace-nowrap"
              title={`ตรวจสอบข้อมูลล่าสุด: ${venue.last_verified}`}
            >
              อัปเดตล่าสุด {formatVerifiedDate(venue.last_verified)}
            </span>

            {distanceKm !== undefined && (
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#182736] border border-[#254463] text-[11px] font-semibold text-[#7DD3FC] tabular-nums whitespace-nowrap">
                ห่าง {formatDistanceKm(distanceKm)}
              </span>
            )}
          </div>
        </div>

        {/* Service, booking & RPG system badges */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {closed && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#2D3646] text-[#97A3B5]">
              ปิดให้บริการแล้ว
            </span>
          )}

          {sample && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#1A202B] border border-[#343E50] text-[#97A3B5]">
              ข้อมูลตัวอย่าง
            </span>
          )}

          {venue.has_gm ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#2A3342] text-[#DCE2EC]">
              <Sparkles className="w-3 h-3 shrink-0 text-[#D98A1C]" aria-hidden="true" />
              GM ประจำร้าน
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#1C222C] text-[#97A3B5]">
              <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
              เช่าโต๊ะ/ห้องอย่างเดียว
            </span>
          )}

          {venue.private_room && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#2A3342] text-[#DCE2EC]">
              <DoorClosed className="w-3 h-3 shrink-0 text-[#D98A1C]" aria-hidden="true" />
              Private Room
            </span>
          )}

          {venue.advance_booking_days && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#2B2317] border border-[#5C441E] text-[#F2C679]">
              <CalendarClock className="w-3 h-3 shrink-0" aria-hidden="true" />
              {venue.advance_booking_days}
            </span>
          )}

          {venue.systems.map((system) => (
            <span
              key={system}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[#181D26] border border-[#2D3646] text-[#C6CDD8]"
            >
              {system}
            </span>
          ))}
        </div>

        {/* Store atmosphere thumbnail preview if photos exist */}
        {photos.length > 0 && (
          <div className="mt-2.5 flex items-center gap-1.5 overflow-hidden">
            {photos.slice(0, 3).map((src, idx) => (
              <div
                key={`${src.slice(0, 20)}-${idx}`}
                className="relative w-16 h-12 rounded-md overflow-hidden border border-[#394457] bg-[#13171D] shrink-0"
              >
                <img
                  src={src}
                  alt={`บรรยากาศ ${venue.name} ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            {photos.length > 3 && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#181D26] border border-[#2D3646] text-[11px] font-medium text-[#C6CDD8] tabular-nums">
                <ImageIcon className="w-3 h-3 text-[#97A3B5]" aria-hidden="true" />
                +{photos.length - 3} รูป
              </span>
            )}
          </div>
        )}

        {/* Optional venue note */}
        {venue.notes &&
          (sample ? (
            <p className="mt-2 px-2.5 py-1.5 rounded-md bg-[#181D26] text-[11px] text-[#97A3B5]">
              {venue.notes}
            </p>
          ) : (
            <div className="mt-2.5 px-3 py-2 rounded-lg bg-[#2B2317] border border-[#6B4D1D] text-xs font-medium text-[#F2C679] flex items-start gap-2">
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{venue.notes}</span>
            </div>
          ))}

        {/* Structured logistics block: Transit, Parking & Price/Session */}
        <div className="mt-2.5 py-2 border-y border-[#2D3646] space-y-1.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[#C6CDD8] min-w-0">
              <TrainFront className="w-3.5 h-3.5 shrink-0 text-[#97A3B5]" aria-hidden="true" />
              <span className="truncate">{venue.transit_parking}</span>
            </div>
            <span className="font-semibold text-[#EFECE6] tabular-nums whitespace-nowrap">
              {venue.price_range}
            </span>
          </div>

          {venue.parking && (
            <div className="flex items-center gap-1.5 text-[#97A3B5]">
              <Car className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{venue.parking}</span>
            </div>
          )}
        </div>

        {/* Action handoffs */}
        <div
          className="mt-2.5 flex flex-wrap items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <a
            href={venue.google_maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#EAE5DA] hover:bg-[#F5F2EB] text-[#13171D] text-xs font-semibold transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>เปิดใน Google Maps</span>
          </a>

          {venue.facebook_url && (
            <a
              href={venue.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#1A202B] hover:bg-[#2A3342] border border-[#394457] text-[#EFECE6] text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>เพจร้าน (Facebook)</span>
            </a>
          )}

          {venue.booking_contact_url && (
            <a
              href={venue.booking_contact_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#2B2317] hover:bg-[#3A2E1D] border border-[#6B4D1D] text-[#F2C679] text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{getBookingChannelLabel(venue.booking_contact_url)}</span>
            </a>
          )}
        </div>

        {/* Card footer: detail drawer trigger + direct edit button */}
        <div
          className="mt-2 pt-2 border-t border-[#293140] flex items-center justify-between gap-2 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenDetail(venue)}
            className="inline-flex items-center min-h-[44px] lg:min-h-[30px] text-xs font-semibold text-[#C6CDD8] hover:text-[#EFECE6] underline cursor-pointer"
          >
            ดูรายละเอียดและรูปบรรยากาศ
          </button>

          <button
            type="button"
            onClick={() => onEdit(venue)}
            className="inline-flex items-center gap-1 min-h-[44px] lg:min-h-[30px] text-[11px] font-semibold text-[#F2C679] hover:text-[#EFECE6] underline cursor-pointer transition-colors"
          >
            <Pencil className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>แก้ไขข้อมูลร้าน</span>
          </button>
        </div>
      </div>
    </article>
  );
}
