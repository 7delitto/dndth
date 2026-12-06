import { useEffect, useState } from 'react';
import {
  CalendarClock,
  Car,
  Clock,
  DoorClosed,
  ExternalLink,
  ImagePlus,
  Info,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  Phone,
  QrCode,
  Sparkles,
  TrainFront,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  formatDistanceKm,
  formatPricePerSession,
  formatVerifiedDate,
  getBookingChannelLabel,
  isSampleVenue,
  resolveVenueTransit,
} from '../lib/venueHelpers';
import type { Venue } from '../types/venue';
import { VenueLogo } from './VenueLogo';

interface VenueDetailDrawerProps {
  venue: Venue | null;
  distanceKm?: number;
  onClose: () => void;
  onEdit: (venue: Venue) => void;
}

export function VenueDetailDrawer({
  venue,
  distanceKm,
  onClose,
  onEdit,
}: VenueDetailDrawerProps) {
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  useEffect(() => {
    setLightboxPhoto(null);
  }, [venue?.id]);

  useEffect(() => {
    if (!venue) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (lightboxPhoto) {
          setLightboxPhoto(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [venue, lightboxPhoto, onClose]);

  if (!venue) return null;

  const sample = isSampleVenue(venue);
  const closed = venue.status === 'closed';
  const photos = venue.photos ?? [];
  const formattedPrice = formatPricePerSession(venue.price_range);
  const transitInfo = resolveVenueTransit(venue);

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
        className="drawer-enter fixed inset-x-3 bottom-3 z-[1200] max-h-[85vh] overflow-y-auto ledger-scroll rounded-2xl bg-[#212834] shadow-[0_24px_56px_rgba(5,8,14,0.68)] lg:absolute lg:inset-x-auto lg:right-5 lg:bottom-5 lg:w-[392px] lg:max-h-[calc(100%-2.5rem)]"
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
                  {venue.advance_booking_days || 'จองล่วงหน้าก่อนเข้าเล่น'}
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
          {/* Store atmosphere photo gallery */}
          {photos.length > 0 ? (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#C6CDD8]">
                  ภาพบรรยากาศในร้าน ({photos.length})
                </span>
                <button
                  type="button"
                  onClick={() => onEdit(venue)}
                  className="text-[11px] font-medium text-[#F2C679] hover:text-[#EFECE6] underline cursor-pointer"
                >
                  + เพิ่มรูป
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto ledger-scroll pb-1">
                {photos.map((src, idx) => (
                  <button
                    key={`${src.slice(0, 20)}-${idx}`}
                    type="button"
                    onClick={() => setLightboxPhoto(src)}
                    className="w-32 h-24 rounded-lg overflow-hidden border border-[#394457] hover:border-[#D98A1C] bg-[#13171D] shrink-0 cursor-pointer transition-colors"
                  >
                    <img
                      src={src}
                      alt={`บรรยากาศร้าน ${venue.name} รูปที่ ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onEdit(venue)}
              className="mb-4 w-full py-2.5 px-3 rounded-xl border border-dashed border-[#394457] hover:border-[#D98A1C] bg-[#181D26] text-xs font-medium text-[#97A3B5] hover:text-[#EFECE6] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-[#D98A1C]" aria-hidden="true" />
              <span>ยังไม่มีภาพบรรยากาศในร้าน — กดเพื่อเพิ่มรูป</span>
            </button>
          )}

          {/* Operational note */}
          {venue.notes &&
            (sample ? (
              <p className="mb-3.5 px-3 py-2 rounded-lg bg-[#181D26] text-xs text-[#97A3B5]">
                {venue.notes}
              </p>
            ) : (
              <div className="mb-3.5 px-3 py-2.5 rounded-lg bg-[#2B2317] border border-[#6B4D1D] text-xs font-medium text-[#F2C679] flex items-start gap-2">
                <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{venue.notes}</span>
              </div>
            ))}

          {/* Full structured venue logistics grid */}
          <dl className="grid grid-cols-1 gap-2.5 rounded-xl bg-[#181D26] border border-[#2D3646] p-3.5 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-start gap-1.5">
                {venue.has_gm ? (
                  <Sparkles className="w-3.5 h-3.5 text-[#D98A1C] mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Users className="w-3.5 h-3.5 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <dt className="text-[#97A3B5]">GM ประจำร้าน</dt>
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
                  <dt className="text-[#97A3B5]">Private Room</dt>
                  <dd className="font-semibold text-[#EFECE6] mt-0.5">
                    {venue.private_room ? 'มีห้องส่วนตัว/เก็บเสียง' : 'โต๊ะรวมในร้าน'}
                  </dd>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2D3646]">
              <div className="flex items-start gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">ราคา / คน / Session</dt>
                  <dd className="font-semibold text-[#EFECE6] tabular-nums mt-0.5">
                    {formattedPrice}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-[#D98A1C] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">นัดล่วงหน้า</dt>
                  <dd className="font-semibold text-[#EFECE6] mt-0.5">
                    {venue.advance_booking_days || 'สอบถามทางร้าน'}
                  </dd>
                </div>
              </div>
            </div>

            {venue.opening_hours && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#2D3646]">
                <Clock className="w-4 h-4 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">เวลาเปิด-ปิด และวันหยุดร้าน</dt>
                  <dd className="font-semibold text-[#EFECE6] tabular-nums mt-0.5">
                    {venue.opening_hours}
                  </dd>
                </div>
              </div>
            )}

            {venue.food_drink && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#2D3646]">
                <Utensils className="w-4 h-4 text-[#D98A1C] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">อาหาร / เครื่องดื่ม</dt>
                  <dd className="font-semibold text-[#EFECE6] mt-0.5">
                    {venue.food_drink}
                  </dd>
                </div>
              </div>
            )}

            {venue.parking && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#2D3646]">
                <Car className="w-4 h-4 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">ที่จอดรถ</dt>
                  <dd className="font-semibold text-[#EFECE6] mt-0.5">
                    {venue.parking}
                  </dd>
                </div>
              </div>
            )}

            {venue.phone && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#2D3646]">
                <Phone className="w-4 h-4 text-[#34D399] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">เบอร์โทรติดต่อ</dt>
                  <dd className="font-semibold mt-0.5 tabular-nums">
                    <a
                      href={`tel:${venue.phone.replace(/[^\d+]/g, '')}`}
                      className="text-[#34D399] hover:text-[#EFECE6] underline"
                    >
                      {venue.phone}
                    </a>
                  </dd>
                </div>
              </div>
            )}

            {transitInfo && (
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#2D3646]">
                <TrainFront className="w-4 h-4 text-[#97A3B5] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-[#97A3B5]">รถไฟฟ้าใกล้สุด (BTS / MRT)</dt>
                  <dd className="font-semibold mt-0.5">
                    {transitInfo.directionsUrl ? (
                      <a
                        href={transitInfo.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#EFECE6] hover:text-[#F2C679] underline decoration-[#5C6675] hover:decoration-[#F2C679] underline-offset-2 transition-colors"
                      >
                        {transitInfo.label} (ดูเส้นทาง)
                      </a>
                    ) : (
                      <span className="text-[#EFECE6]">{transitInfo.label}</span>
                    )}
                  </dd>
                </div>
              </div>
            )}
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
                  className="min-h-[44px] px-3 rounded-lg bg-[#181D26] hover:bg-[#2A3342] border border-[#394457] text-[#EFECE6] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>เพจ Facebook</span>
                </a>
              )}

              {venue.booking_contact_url && (
                <a
                  href={venue.booking_contact_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-3 rounded-lg bg-[#2B2317] hover:bg-[#3A2E1D] border border-[#6B4D1D] text-[#F2C679] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{getBookingChannelLabel(venue.booking_contact_url)}</span>
                </a>
              )}
            </div>

            {venue.line_qr_url && (
              <div className="mt-1 rounded-xl bg-[#181D26] border border-[#2D3646] p-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(venue.line_qr_url ?? null)}
                  className="w-16 h-16 rounded-lg overflow-hidden bg-[#FFFFFF] border border-[#394457] shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                  title="กดเพื่อขยายภาพ QR เข้ากลุ่ม Line"
                >
                  <img
                    src={venue.line_qr_url}
                    alt={`QR เข้ากลุ่ม Line ของ ${venue.name}`}
                    className="w-full h-full object-contain"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#EFECE6]">
                    <QrCode className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                    <span>QR เข้ากลุ่ม Line</span>
                  </div>
                  <p className="text-[11px] text-[#97A3B5] mt-0.5">
                    สแกนหรือกดที่ภาพเพื่อขยาย QR สำหรับเข้ากลุ่ม Line ของร้าน
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Direct edit footer */}
          <div className="mt-4 pt-3 border-t border-[#2D3646] flex items-center justify-end">
            <button
              type="button"
              onClick={() => onEdit(venue)}
              className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[32px] text-xs font-semibold text-[#F2C679] hover:text-[#EFECE6] underline cursor-pointer transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>แก้ไขข้อมูลร้าน / เพิ่มภาพบรรยากาศ</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Lightbox for full-size atmosphere photo view */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-[1400] bg-[#0B0E14]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            aria-label="ปิดภาพขยาย"
            className="fixed top-4 right-4 w-11 h-11 rounded-lg bg-[#212834] border border-[#394457] text-[#EFECE6] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxPhoto}
            alt={`ภาพขยายบรรยากาศ ${venue.name}`}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] rounded-xl border border-[#394457] object-contain shadow-[0_24px_64px_rgba(0,0,0,0.8)]"
          />
        </div>
      )}
    </>
  );
}
