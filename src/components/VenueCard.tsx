import {
  DoorClosed,
  ExternalLink,
  Flag,
  Info,
  MapPin,
  MessageCircle,
  Navigation,
  Sparkles,
  TrainFront,
  Users,
} from 'lucide-react';
import { buildReportIssueUrl, isPlaceholderFormUrl } from '../config';
import {
  formatVerifiedDate,
  getBookingChannelLabel,
  isSampleVenue,
} from '../lib/venueHelpers';
import type { Venue } from '../types/venue';
import { VenueLogo } from './VenueLogo';

interface VenueCardProps {
  venue: Venue;
  isSelected: boolean;
  onSelect: (venue: Venue) => void;
  onOpenDetail: (venue: Venue) => void;
  onHoverChange?: (venueId: string | null) => void;
}

export function VenueCard({
  venue,
  isSelected,
  onSelect,
  onOpenDetail,
  onHoverChange,
}: VenueCardProps) {
  const sample = isSampleVenue(venue);
  const closed = venue.status === 'closed';
  const reportUrl = buildReportIssueUrl(venue.name);
  const placeholderReport = isPlaceholderFormUrl(reportUrl);

  return (
    <article
      id={`venue-card-${venue.id}`}
      onClick={() => onSelect(venue)}
      onMouseEnter={() => onHoverChange?.(venue.id)}
      onMouseLeave={() => onHoverChange?.(null)}
      className={`rounded-xl bg-[#FFFFFF] border transition-colors duration-150 cursor-pointer ${
        isSelected
          ? 'border-[#D98A1C] ring-2 ring-[#D98A1C]/25'
          : 'border-[#DDD6C7] hover:border-[#B9AE96]'
      } ${closed ? 'opacity-80' : ''}`}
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
              <h2 className="font-display text-base sm:text-[17px] font-bold text-[#1C2128] leading-snug tracking-[-0.01em]">
                {venue.name}
              </h2>
              <p className="mt-0.5 flex items-start gap-1.5 text-xs sm:text-[13px] text-[#525B66]">
                <MapPin
                  className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#737C87]"
                  aria-hidden="true"
                />
                <span>
                  {venue.district ? `${venue.district} · ` : ''}
                  {venue.province}
                </span>
              </p>
            </div>
          </div>

          <span
            className="shrink-0 inline-flex items-center px-2 py-0.5 rounded bg-[#F5F2EB] border border-[#DDD6C7] text-[11px] font-medium text-[#525B66] tabular-nums whitespace-nowrap"
            title={`ตรวจสอบข้อมูลล่าสุด: ${venue.last_verified}`}
          >
            อัปเดตล่าสุด {formatVerifiedDate(venue.last_verified)}
          </span>
        </div>

        {/* Service & RPG system badges */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {closed && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#EFECE3] text-[#525B66]">
              ปิดให้บริการแล้ว
            </span>
          )}

          {sample && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F3F4F6] text-[#4B5563]">
              ข้อมูลตัวอย่าง
            </span>
          )}

          {venue.has_gm ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#EEF1F4] text-[#28313D]">
              <Sparkles className="w-3 h-3 shrink-0 text-[#525B66]" aria-hidden="true" />
              มี GM ประจำร้าน
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#F4F3EF] text-[#525B66]">
              <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
              เช่าโต๊ะ/ห้องอย่างเดียว
            </span>
          )}

          {venue.private_room && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#EEF1F4] text-[#28313D]">
              <DoorClosed className="w-3 h-3 shrink-0 text-[#525B66]" aria-hidden="true" />
              ห้องส่วนตัว
            </span>
          )}

          {venue.systems.map((system) => (
            <span
              key={system}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[#F9F7F2] border border-[#E5DFD3] text-[#364150]"
            >
              {system}
            </span>
          ))}
        </div>

        {/* Optional venue note */}
        {venue.notes &&
          (sample ? (
            <p className="mt-2 px-2.5 py-1.5 rounded-md bg-[#F5F2EB] text-[11px] text-[#525B66]">
              {venue.notes}
            </p>
          ) : (
            <div className="mt-2.5 px-3 py-2 rounded-lg bg-[#FEF8EA] border border-[#F2D79B] text-xs font-medium text-[#7C4A07] flex items-start gap-2">
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{venue.notes}</span>
            </div>
          ))}

        {/* Structured logistics row: Transit/Parking + Tabular Price */}
        <div className="mt-2.5 py-2 border-y border-[#EFECE3] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[#364150] min-w-0">
            <TrainFront className="w-3.5 h-3.5 shrink-0 text-[#525B66]" aria-hidden="true" />
            <span className="truncate">{venue.transit_parking}</span>
          </div>
          <span className="font-semibold text-[#1C2128] tabular-nums whitespace-nowrap">
            {venue.price_range}
          </span>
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
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#1C2128] hover:bg-[#2C3440] text-[#FFFFFF] text-xs font-semibold transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>เปิดใน Google Maps</span>
          </a>

          {venue.facebook_url && (
            <a
              href={venue.facebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#FFFFFF] hover:bg-[#F5F2EB] border border-[#C9BFA9] text-[#1C2128] text-xs font-semibold transition-colors"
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
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] lg:min-h-[36px] px-3 rounded-lg bg-[#FEF8EA] hover:bg-[#FEF3DC] border border-[#D98A1C] text-[#8C5105] text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{getBookingChannelLabel(venue.booking_contact_url)}</span>
            </a>
          )}
        </div>

        {/* Card footer: detail drawer trigger + pre-filled issue report link */}
        <div
          className="mt-2 pt-2 border-t border-[#F2EFE8] flex items-center justify-between gap-2 text-xs"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenDetail(venue)}
            className="inline-flex items-center min-h-[44px] lg:min-h-[30px] text-xs font-semibold text-[#364150] hover:text-[#1C2128] underline cursor-pointer"
          >
            ดูรายละเอียดและพิกัด
          </button>

          <a
            href={reportUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={
              placeholderReport
                ? 'ตั้งค่าลิงก์ Google Form จริงได้ที่ src/config.ts'
                : undefined
            }
            className="inline-flex items-center gap-1 min-h-[44px] lg:min-h-[30px] text-[11px] font-medium text-[#636C77] hover:text-[#1C2128] underline transition-colors"
          >
            <Flag className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>แจ้งข้อมูลคลาดเคลื่อน / ร้านปิด</span>
          </a>
        </div>
      </div>
    </article>
  );
}
