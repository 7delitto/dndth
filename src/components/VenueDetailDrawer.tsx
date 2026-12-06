import { useEffect } from 'react';
import {
  CalendarClock,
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
  Wallet,
  X,
} from 'lucide-react';
import { buildReportIssueUrl, isPlaceholderFormUrl } from '../config';
import {
  formatDistanceKm,
  formatVerifiedDate,
  getBookingChannelLabel,
  isSampleVenue,
} from '../lib/venueHelpers';
import type { Venue } from '../types/venue';
import { VenueLogo } from './VenueLogo';

interface VenueDetailDrawerProps {
  venue: Venue | null;
  distanceKm?: number;
  onClose: () => void;
}

export function VenueDetailDrawer({
  venue,
  distanceKm,
  onClose,
}: VenueDetailDrawerProps) {
  useEffect(() => {
    if (!venue) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [venue, onClose]);

  if (!venue) return null;

  const sample = isSampleVenue(venue);
  const closed = venue.status === 'closed';
  const reportUrl = buildReportIssueUrl(venue.name);
  const placeholderReport = isPlaceholderFormUrl(reportUrl);

  return (
    <>
      {/* Mobile scrim backdrop above Leaflet controls */}
      <div
        className="fixed inset-0 z-[1100] bg-[#0B0E14]/70 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-label={`รายละเอียดร้าน ${venue.name}`}
        className="drawer-enter fixed inset-x-3 bottom-3 z-[1200] max-h-[84vh] overflow-y-auto ledger-scroll rounded-2xl bg-[#212834] shadow-[0_24px_56px_rgba(5,8,14,0.68)] lg:absolute lg:inset-x-auto lg:right-5 lg:bottom-5 lg:w-[380px] lg:max-h-[calc(100%-2.5rem)]"
      >
        {/* Full tonal header band with venue logo */}
        <div className="bg-[#181D26] border-b border-[#2D3646] px-5 py-4 rounded-t-2xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3 min-w-0">
              <VenueLogo
                name={venue.name}
                logoUrl={venue.logo_url}
                size="md"
                closed={closed}
              />
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#EFECE6] leading-snug">
                  {venue.name}
                </h2>
                <p className="mt-0.5 flex items-start gap-1.5 text-xs text-[#97A3B5]">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    {venue.district ? `${venue.district}, ` : ''}
                    {venue.province}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างรายละเอียด"
              className="w-11 h-11 -mr-2 -mt-2 rounded-lg flex items-center justify-center text-[#97A3B5] hover:bg-[#2A3342] hover:text-[#EFECE6] shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {closed ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-[#2D3646] text-[#97A3B5]">
                  ปิดให้บริการแล้ว
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#2B2317] border border-[#6B4D1D] text-[#F2C679]">
                  <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                  จองล่วงหน้าก่อนเข้าเล่น
                </span>
              )}

              {distanceKm !== undefined && (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold bg-[#182736] border border-[#254463] text-[#7DD3FC] tabular-nums">
                  ห่าง {formatDistanceKm(distanceKm)}
                </span>
              )}

              {sample && (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold bg-[#212834] border border-[#394457] text-[#97A3B5]">
                  ข้อมูลตัวอย่าง
                </span>
              )}
            </div>

            <span className="text-[11px] font-medium text-[#97A3B5] tabular-nums">
              อัปเดตล่าสุด {formatVerifiedDate(venue.last_verified)}
            </span>
          </div>
        </div>

        <div className="p-5">
          {/* Operational note */}
          {venue.notes &&
            (sample ? (
              <p className="px-3 py-2 rounded-lg bg-[#181D26] text-xs text-[#97A3B5]">
                {venue.notes}
              </p>
            ) : (
              <div className="px-3 py-2.5 rounded-lg bg-[#2B2317] border border-[#6B4D1D] text-xs font-medium text-[#F2C679] flex items-start gap-2">
                <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{venue.notes}</span>
              </div>
            ))}

          {/* Logistics summary grid */}
          <dl className="mt-3.5 grid grid-cols-1 gap-2.5 rounded-xl bg-[#181D26] border border-[#2D3646] p-3.5 text-xs">
            <div className="flex items-start gap-2.5">
              <TrainFront className="w-4 h-4 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-[#97A3B5]">การเดินทางและที่จอดรถ</dt>
                <dd className="font-semibold text-[#EFECE6] mt-0.5">
                  {venue.transit_parking}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-2 border-t border-[#2D3646]">
              <Wallet className="w-4 h-4 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-[#97A3B5]">ช่วงราคา</dt>
                <dd className="font-semibold text-[#EFECE6] tabular-nums mt-0.5">
                  {venue.price_range}
                </dd>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2D3646]">
              <div className="flex items-start gap-1.5">
                {venue.has_gm ? (
                  <Sparkles className="w-3.5 h-3.5 text-[#D98A1C] mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Users className="w-3.5 h-3.5 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <dt className="text-[#97A3B5]">บริการ GM</dt>
                  <dd className="font-semibold text-[#EFECE6] mt-0.5">
                    {venue.has_gm ? 'มี GM ประจำร้าน' : 'เช่าโต๊ะ/ห้องอย่างเดียว'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-1.5">
                <DoorClosed
                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                    venue.private_room ? 'text-[#D98A1C]' : 'text-[#97A3B5]'
                  }`}
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[#97A3B5]">ห้องส่วนตัว</dt>
                  <dd className="font-semibold text-[#EFECE6] mt-0.5">
                    {venue.private_room ? 'มีห้องส่วนตัว/เก็บเสียง' : 'โต๊ะรวมในร้าน'}
                  </dd>
                </div>
              </div>
            </div>
          </dl>

          {/* Supported RPG systems */}
          {venue.systems.length > 0 && (
            <div className="mt-4">
              <div className="text-xs font-semibold text-[#97A3B5] mb-1.5">
                ระบบเกมที่รองรับ
              </div>
              <div className="flex flex-wrap gap-1.5">
                {venue.systems.map((sys) => (
                  <span
                    key={sys}
                    className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#181D26] border border-[#2D3646] text-[#EFECE6]"
                  >
                    {sys}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Primary actions */}
          <div className="mt-4 flex flex-col gap-2">
            <a
              href={venue.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] px-4 rounded-lg bg-[#EAE5DA] hover:bg-[#F5F2EB] text-[#13171D] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="w-4 h-4" aria-hidden="true" />
              <span>เปิดใน Google Maps</span>
            </a>

            <div
              className={`grid gap-2 ${
                venue.facebook_url && venue.booking_contact_url
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {venue.facebook_url && (
                <a
                  href={venue.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3 rounded-lg bg-[#181D26] hover:bg-[#2A3342] border border-[#394457] text-[#EFECE6] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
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
                  className="min-h-[44px] px-3 rounded-lg bg-[#2B2317] hover:bg-[#3A2E1D] border border-[#6B4D1D] text-[#F2C679] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{getBookingChannelLabel(venue.booking_contact_url)}</span>
                </a>
              )}
            </div>
          </div>

          {/* Subtle community issue report footer */}
          <div className="mt-4 pt-3 border-t border-[#2D3646] flex items-center justify-end">
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={
                placeholderReport
                  ? 'ตั้งค่าลิงก์ Google Form จริงได้ที่ src/config.ts'
                  : undefined
              }
              className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[32px] text-xs text-[#97A3B5] hover:text-[#EFECE6] underline transition-colors"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>แจ้งข้อมูลคลาดเคลื่อน / ร้านปิด</span>
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
