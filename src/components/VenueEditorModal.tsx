import { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  Car,
  Check,
  Clock,
  Crosshair,
  DoorClosed,
  Download,
  ImagePlus,
  Link2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  QrCode,
  Sparkles,
  Trash2,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import { TOP_15_TRPG_SYSTEMS } from '../data/trpgSystems';
import {
  compressImageFile,
  extractCoordsFromGoogleMapsUrl,
} from '../lib/imageUtils';
import {
  findNearestTransitStation,
  formatDistanceKm,
  type UserCoordinates,
} from '../lib/venueHelpers';
import type { Venue, VenueStatus } from '../types/venue';

const PRESET_SYSTEMS: readonly string[] = TOP_15_TRPG_SYSTEMS;

const FOOD_DRINK_PRESETS = [
  'มีอาหาร/เครื่องดื่มขาย',
  'นำอาหารเข้าได้',
  'งดนำอาหารเข้า',
];

const MAX_PHOTOS = 6;

interface VenueEditorModalProps {
  isOpen: boolean;
  isAdmin: boolean;
  initialVenue: Venue | null;
  allVenues: Venue[];
  userLocation: UserCoordinates | null;
  onClose: () => void;
  onSave: (venue: Venue, action: 'create' | 'edit', submittedBy?: string) => void;
  onDelete: (venueId: string) => void;
  onExportJson: () => void;
}

interface FormState {
  id: string;
  name: string;
  province: string;
  district: string;
  lat: string;
  lng: string;
  logo_url: string;
  has_gm: boolean;
  private_room: boolean;
  systems: string[];
  customSystem: string;
  price_range: string;
  advance_booking_days: string;
  opening_hours: string;
  food_drink: string;
  parking: string;
  transit_parking: string;
  photos: string[];
  photoUrlInput: string;
  google_maps_url: string;
  facebook_url: string;
  booking_contact_url: string;
  phone: string;
  line_qr_url: string;
  status: VenueStatus;
  notes: string;
}

function getCurrentYearMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function venueToFormState(venue: Venue | null, userLocation: UserCoordinates | null): FormState {
  if (!venue) {
    return {
      id: '',
      name: '',
      province: 'กรุงเทพมหานคร',
      district: '',
      lat: userLocation ? userLocation.lat.toFixed(5) : '13.7367',
      lng: userLocation ? userLocation.lng.toFixed(5) : '100.5631',
      logo_url: '',
      has_gm: true,
      private_room: false,
      systems: ['D&D 5e'],
      customSystem: '',
      price_range: '',
      advance_booking_days: 'ล่วงหน้าอย่างน้อย 2-3 วัน',
      opening_hours: '',
      food_drink: '',
      parking: '',
      transit_parking: '',
      photos: [],
      photoUrlInput: '',
      google_maps_url: '',
      facebook_url: '',
      booking_contact_url: '',
      phone: '',
      line_qr_url: '',
      status: 'active',
      notes: '',
    };
  }

  return {
    id: venue.id,
    name: venue.name,
    province: venue.province,
    district: venue.district,
    lat: String(venue.lat),
    lng: String(venue.lng),
    logo_url: venue.logo_url ?? '',
    has_gm: venue.has_gm,
    private_room: venue.private_room,
    systems: [...venue.systems],
    customSystem: '',
    price_range: venue.price_range,
    advance_booking_days: venue.advance_booking_days ?? '',
    opening_hours: venue.opening_hours ?? '',
    food_drink: venue.food_drink ?? '',
    parking: venue.parking ?? '',
    transit_parking: venue.transit_parking,
    photos: [...(venue.photos ?? [])],
    photoUrlInput: '',
    google_maps_url: venue.google_maps_url,
    facebook_url: venue.facebook_url,
    booking_contact_url: venue.booking_contact_url ?? '',
    phone: venue.phone ?? '',
    line_qr_url: venue.line_qr_url ?? '',
    status: venue.status,
    notes: venue.notes ?? '',
  };
}

export function VenueEditorModal({
  isOpen,
  isAdmin,
  initialVenue,
  allVenues,
  userLocation,
  onClose,
  onSave,
  onDelete,
  onExportJson,
}: VenueEditorModalProps) {
  const [mode, setMode] = useState<'create' | 'edit'>(initialVenue ? 'edit' : 'create');
  const [selectedEditId, setSelectedEditId] = useState<string>(initialVenue?.id ?? '');
  const [form, setForm] = useState<FormState>(() =>
    venueToFormState(initialVenue, userLocation),
  );
  const [submittedBy, setSubmittedBy] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [coordsNotice, setCoordsNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const backdropMouseDownRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setCoordsNotice(null);
    if (initialVenue) {
      setMode('edit');
      setSelectedEditId(initialVenue.id);
      setForm(venueToFormState(initialVenue, userLocation));
    } else {
      setMode('create');
      setSelectedEditId(allVenues[0]?.id ?? '');
      setForm(venueToFormState(null, userLocation));
    }
  }, [isOpen, initialVenue, allVenues, userLocation]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const switchToCreate = () => {
    setMode('create');
    setErrorMsg(null);
    setCoordsNotice(null);
    setForm(venueToFormState(null, userLocation));
  };

  const switchToEdit = (venueId?: string) => {
    const targetId = venueId ?? (selectedEditId || allVenues[0]?.id || '');
    const target = allVenues.find((v) => v.id === targetId) ?? null;
    setMode('edit');
    setSelectedEditId(target?.id ?? '');
    setErrorMsg(null);
    setCoordsNotice(null);
    setForm(venueToFormState(target, userLocation));
  };

  const toggleSystem = (sys: string) => {
    setForm((prev) => ({
      ...prev,
      systems: prev.systems.includes(sys)
        ? prev.systems.filter((item) => item !== sys)
        : [...prev.systems, sys],
    }));
  };

  const handleAddCustomSystem = () => {
    const trimmed = form.customSystem.trim();
    if (!trimmed) return;
    if (!form.systems.includes(trimmed)) {
      setForm((prev) => ({
        ...prev,
        systems: [...prev.systems, trimmed],
        customSystem: '',
      }));
    } else {
      setForm((prev) => ({ ...prev, customSystem: '' }));
    }
  };

  const handleLogoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const dataUrl = await compressImageFile(files[0], 200, 0.85);
      setForm((prev) => ({ ...prev, logo_url: dataUrl }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'อัปโหลดโลโก้ไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  const handlePhotosUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remainingSlots = MAX_PHOTOS - form.photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`ใส่ภาพบรรยากาศได้สูงสุด ${MAX_PHOTOS} รูปต่อร้าน`);
      return;
    }

    setUploading(true);
    setErrorMsg(null);
    try {
      const selected = Array.from(files).slice(0, remainingSlots);
      const compressed = await Promise.all(
        selected.map((file) => compressImageFile(file, 960, 0.78)),
      );
      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...compressed].slice(0, MAX_PHOTOS),
      }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'อัปโหลดภาพบรรยากาศไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  const handleAddPhotoUrl = () => {
    const url = form.photoUrlInput.trim();
    if (!url) return;
    if (form.photos.length >= MAX_PHOTOS) {
      setErrorMsg(`ใส่ภาพบรรยากาศได้สูงสุด ${MAX_PHOTOS} รูปต่อร้าน`);
      return;
    }
    setForm((prev) => ({
      ...prev,
      photos: [...prev.photos, url],
      photoUrlInput: '',
    }));
  };

  const handleRemovePhoto = (index: number) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleLineQrUpload = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const compressed = await compressImageFile(file, 480, 0.85);
      setForm((prev) => ({ ...prev, line_qr_url: compressed }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'อัปโหลดภาพ QR Line ไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  const handleGoogleMapsUrlChange = (value: string) => {
    const extracted = extractCoordsFromGoogleMapsUrl(value);
    if (extracted) {
      setForm((prev) => ({
        ...prev,
        google_maps_url: value,
        lat: extracted.lat.toFixed(6),
        lng: extracted.lng.toFixed(6),
      }));
      setCoordsNotice(
        extracted.source === 'viewport'
          ? 'ดึงพิกัดกลางหน้าจอจากลิงก์แล้ว (หากต้องการตรงตึกเป๊ะ ให้คลิกขวาบนหมุดใน Google Maps แล้วคัดลอกตัวเลขพิกัดมาวางในช่อง Latitude ได้เลย)'
          : 'ดึงพิกัดปักหมุดร้านจริง (Lat / Lng) จาก Google Maps ให้อัตโนมัติแล้ว',
      );
    } else {
      setForm((prev) => ({ ...prev, google_maps_url: value }));
    }
  };

  const handleLatInputChange = (value: string) => {
    const extracted = extractCoordsFromGoogleMapsUrl(value);
    if (extracted) {
      setForm((prev) => ({
        ...prev,
        lat: extracted.lat.toFixed(6),
        lng: extracted.lng.toFixed(6),
      }));
      setCoordsNotice('แยกค่า Latitude และ Longitude ให้อัตโนมัติแล้ว');
      return;
    }
    setForm((prev) => ({ ...prev, lat: value }));
  };

  const handleUseMyLocation = () => {
    if (userLocation) {
      setForm((prev) => ({
        ...prev,
        lat: userLocation.lat.toFixed(6),
        lng: userLocation.lng.toFixed(6),
      }));
      setCoordsNotice('ใส่พิกัดปัจจุบันของคุณเรียบร้อยแล้ว');
      return;
    }

    if (!('geolocation' in navigator)) {
      setErrorMsg('เบราว์เซอร์นี้ไม่รองรับการดึงพิกัด');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        }));
        setCoordsNotice('ใส่พิกัดปัจจุบันของคุณเรียบร้อยแล้ว');
      },
      () => {
        setErrorMsg('ไม่สามารถดึงพิกัดได้ กรุณาพิมพ์ Lat / Lng หรือวางลิงก์ Google Maps');
      },
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    const trimmedName = form.name.trim();
    const trimmedProvince = form.province.trim();
    const latNum = Number.parseFloat(form.lat);
    const lngNum = Number.parseFloat(form.lng);

    if (!trimmedName) {
      setErrorMsg('กรุณากรอกชื่อร้าน');
      return;
    }
    if (!trimmedProvince) {
      setErrorMsg('กรุณากรอกจังหวัด');
      return;
    }
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      setErrorMsg('กรุณากรอกพิกัด Latitude และ Longitude ให้ถูกต้อง');
      return;
    }

    const generatedId =
      form.id ||
      `${trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9ก-๙]+/g, '-')
        .replace(/^-|-$/g, '') || 'venue'}-${Date.now().toString(36)}`;

    const venuePayload: Venue = {
      id: generatedId,
      name: trimmedName,
      province: trimmedProvince,
      district: form.district.trim(),
      lat: latNum,
      lng: lngNum,
      logo_url: form.logo_url.trim() || undefined,
      has_gm: form.has_gm,
      private_room: form.private_room,
      systems: form.systems.length > 0 ? form.systems : ['D&D 5e'],
      price_range: form.price_range.trim() || 'สอบถามทางร้าน',
      advance_booking_days: form.advance_booking_days.trim() || undefined,
      opening_hours: form.opening_hours.trim() || undefined,
      food_drink: form.food_drink.trim() || undefined,
      parking: form.parking.trim() || undefined,
      transit_parking: form.transit_parking.trim(),
      photos: form.photos,
      google_maps_url:
        form.google_maps_url.trim() ||
        `https://www.google.com/maps?q=${latNum},${lngNum}`,
      facebook_url: form.facebook_url.trim(),
      booking_contact_url: form.booking_contact_url.trim() || undefined,
      phone: form.phone.trim() || undefined,
      line_qr_url: form.line_qr_url.trim() || undefined,
      last_verified: getCurrentYearMonth(),
      status: form.status,
      notes: form.notes.trim() || undefined,
    };

    try {
      onSave(venuePayload, mode, submittedBy);
      setSubmittedBy('');
    } catch {
      setErrorMsg('พื้นที่บันทึกในเบราว์เซอร์เต็ม ลองลดจำนวนหรือขนาดรูปภาพลง');
    }
  };

  const handleDeleteCurrent = () => {
    if (!form.id) return;
    if (window.confirm(`ยืนยันการลบร้าน "${form.name}" ออกจากรายการ?`)) {
      onDelete(form.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1300] flex items-end sm:items-center justify-center bg-[#0B0E14]/75 p-0 sm:p-4"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
        backdropMouseDownRef.current = false;
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'create' ? 'เพิ่มร้านใหม่' : 'แก้ไขข้อมูลร้าน'}
        className="drawer-enter w-full sm:max-w-2xl max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#212834] border border-[#2D3646] shadow-[0_24px_64px_rgba(5,8,14,0.75)] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="shrink-0 bg-[#181D26] border-b border-[#2D3646] px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#EFECE6]">
              {mode === 'create' ? 'เพิ่มร้านเล่น TRPG ใหม่' : 'แก้ไขข้อมูลร้าน'}
            </h2>
            <p className="text-xs text-[#97A3B5] mt-0.5">
              {isAdmin
                ? 'โหมดแอดมิน: บันทึกแล้วจะอัปเดตบนแผนที่ทันที'
                : 'ข้อมูลที่คุณส่งจะเข้าคิวรอแอดมินตรวจสอบและอนุมัติก่อนแสดงบนหน้าเว็บ'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-11 h-11 -mr-1.5 rounded-lg flex items-center justify-center text-[#97A3B5] hover:bg-[#2A3342] hover:text-[#EFECE6] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Create vs Edit mode switcher */}
        <div className="shrink-0 bg-[#1C222C] border-b border-[#2D3646] px-5 py-2.5 flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#13171D] p-1 border border-[#2D3646]">
            <button
              type="button"
              onClick={switchToCreate}
              className={`min-h-[36px] px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'create'
                  ? 'bg-[#D98A1C] text-[#13171D]'
                  : 'text-[#C6CDD8] hover:text-[#EFECE6]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>เพิ่มร้านใหม่</span>
            </button>
            <button
              type="button"
              onClick={() => switchToEdit()}
              disabled={allVenues.length === 0}
              className={`min-h-[36px] px-3 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-40 ${
                mode === 'edit'
                  ? 'bg-[#D98A1C] text-[#13171D]'
                  : 'text-[#C6CDD8] hover:text-[#EFECE6]'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>แก้ไขร้านที่มีอยู่</span>
            </button>
          </div>

          {mode === 'edit' && allVenues.length > 0 && (
            <select
              value={selectedEditId}
              onChange={(e) => switchToEdit(e.target.value)}
              aria-label="เลือกร้านที่ต้องการแก้ไข"
              className="flex-1 min-w-[200px] h-10 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-xs font-medium text-[#EFECE6] focus:border-[#D98A1C] focus:outline-none"
            >
              {allVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.province})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Scrollable Form Body */}
        <form
          id="venue-editor-form"
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 overflow-y-auto ledger-scroll px-5 py-4 space-y-5"
        >
          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-lg bg-[#3A1E1E] border border-[#7F3434] text-xs font-medium text-[#FCA5A5]"
            >
              {errorMsg}
            </div>
          )}

          {/* Section 1: Identity & Logo */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-bold text-[#F2C679] mb-1">
              1. ข้อมูลพื้นฐานและโลโก้ร้าน
            </legend>

            <div>
              <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                ชื่อร้าน <span className="text-[#D98A1C]">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="เช่น the haven club by Tabletop Society"
                className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  จังหวัด <span className="text-[#D98A1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.province}
                  onChange={(e) => setForm({ ...form, province: e.target.value })}
                  placeholder="เช่น กรุงเทพมหานคร, เชียงใหม่"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  ย่าน / เขต / อำเภอ
                </label>
                <input
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  placeholder="เช่น สุขุมวิท 101/1, บางนา"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
            </div>

            {/* Store Logo Upload or URL */}
            <div className="rounded-xl bg-[#181D26] border border-[#2D3646] p-3">
              <div className="text-xs font-medium text-[#C6CDD8] mb-2">
                โลโก้ร้าน (แสดงบนหมุดแผนที่และการ์ดร้าน)
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-12 h-12 rounded-lg border border-[#394457] bg-[#13171D] flex items-center justify-center overflow-hidden shrink-0">
                  {form.logo_url ? (
                    <img
                      src={form.logo_url}
                      alt="ตัวอย่างโลโก้"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <MapPin className="w-5 h-5 text-[#7E8B9E]" aria-hidden="true" />
                  )}
                </div>

                <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#212834] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#EFECE6] cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#D98A1C]" aria-hidden="true" />
                  <span>{uploading ? 'กำลังย่อรูป...' : 'อัปโหลดไฟล์โลโก้'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleLogoUpload(e.target.files)}
                  />
                </label>

                <input
                  type="text"
                  value={form.logo_url.startsWith('data:') ? '' : form.logo_url}
                  onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  placeholder="หรือวางลิงก์รูปโลโก้ (https://...)"
                  className="flex-1 min-w-[180px] h-10 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-xs text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />

                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logo_url: '' })}
                    className="text-xs text-[#97A3B5] hover:text-[#EFECE6] underline cursor-pointer"
                  >
                    ล้างโลโก้
                  </button>
                )}
              </div>
            </div>
          </fieldset>

          {/* Section 2: Venue Logistics (GM, Private Room, Parking, Price/Session, Advance Booking) */}
          <fieldset className="space-y-3 pt-2 border-t border-[#2D3646]">
            <legend className="text-xs font-bold text-[#F2C679] mb-1">
              2. ข้อมูลประจำร้าน (GM, Private Room, ที่จอดรถ, ราคา, นัดล่วงหน้า)
            </legend>

            {/* GM & Private Room toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setForm({ ...form, has_gm: !form.has_gm })}
                aria-pressed={form.has_gm}
                className={`min-h-[48px] px-3.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  form.has_gm
                    ? 'bg-[#2B2317] border-[#D98A1C] text-[#EFECE6]'
                    : 'bg-[#161B23] border-[#394457] text-[#97A3B5]'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold">
                  <Sparkles
                    className={`w-4 h-4 ${form.has_gm ? 'text-[#D98A1C]' : 'text-[#7E8B9E]'}`}
                    aria-hidden="true"
                  />
                  <span>มี GM ประจำร้าน</span>
                </span>
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center ${
                    form.has_gm
                      ? 'bg-[#D98A1C] text-[#13171D]'
                      : 'border border-[#4A566B]'
                  }`}
                >
                  {form.has_gm && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setForm({ ...form, private_room: !form.private_room })}
                aria-pressed={form.private_room}
                className={`min-h-[48px] px-3.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  form.private_room
                    ? 'bg-[#2B2317] border-[#D98A1C] text-[#EFECE6]'
                    : 'bg-[#161B23] border-[#394457] text-[#97A3B5]'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold">
                  <DoorClosed
                    className={`w-4 h-4 ${form.private_room ? 'text-[#D98A1C]' : 'text-[#7E8B9E]'}`}
                    aria-hidden="true"
                  />
                  <span>มี Private Room (ห้องส่วนตัว)</span>
                </span>
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center ${
                    form.private_room
                      ? 'bg-[#D98A1C] text-[#13171D]'
                      : 'border border-[#4A566B]'
                  }`}
                >
                  {form.private_room && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  ราคาต่อคน / Session
                </label>
                <input
                  type="text"
                  value={form.price_range}
                  onChange={(e) => setForm({ ...form, price_range: e.target.value })}
                  placeholder="เช่น 350 บาท/คน/Session"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                  <CalendarClock className="w-3.5 h-3.5 text-[#D98A1C]" aria-hidden="true" />
                  <span>นัดล่วงหน้ากี่วัน</span>
                </label>
                <input
                  type="text"
                  value={form.advance_booking_days}
                  onChange={(e) =>
                    setForm({ ...form, advance_booking_days: e.target.value })
                  }
                  placeholder="เช่น ล่วงหน้าอย่างน้อย 3 วัน"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                  <Clock className="w-3.5 h-3.5 text-[#97A3B5]" aria-hidden="true" />
                  <span>เวลาเปิด-ปิด และวันหยุดร้าน</span>
                </label>
                <input
                  type="text"
                  value={form.opening_hours}
                  onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
                  placeholder="เช่น 13:00–22:00 (หยุดวันจันทร์)"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                  <Utensils className="w-3.5 h-3.5 text-[#D98A1C]" aria-hidden="true" />
                  <span>อาหาร / เครื่องดื่ม</span>
                </label>
                <input
                  type="text"
                  value={form.food_drink}
                  onChange={(e) => setForm({ ...form, food_drink: e.target.value })}
                  placeholder="เช่น มีอาหารขาย / นำอาหารเข้าได้"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {FOOD_DRINK_PRESETS.map((preset) => {
                    const parts = form.food_drink
                      .split(/\s*\/\s*/)
                      .map((p) => p.trim())
                      .filter(Boolean);
                    const isActive = parts.includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => {
                          let next = isActive
                            ? parts.filter((p) => p !== preset)
                            : [...parts, preset];
                          if (!isActive && preset === 'งดนำอาหารเข้า') {
                            next = next.filter((p) => p !== 'นำอาหารเข้าได้');
                          } else if (!isActive && preset === 'นำอาหารเข้าได้') {
                            next = next.filter((p) => p !== 'งดนำอาหารเข้า');
                          }
                          setForm({ ...form, food_drink: next.join(' / ') });
                        }}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-[#2B2317] border-[#D98A1C] text-[#F2C679]'
                            : 'bg-[#161B23] border-[#2D3646] text-[#97A3B5] hover:text-[#EFECE6]'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                  <Car className="w-3.5 h-3.5 text-[#97A3B5]" aria-hidden="true" />
                  <span>ที่จอดรถ</span>
                </label>
                <input
                  type="text"
                  value={form.parking}
                  onChange={(e) => setForm({ ...form, parking: e.target.value })}
                  placeholder="เช่น มีที่จอดรถในโครงการ / จอดฟรี"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  รถไฟฟ้าใกล้สุด (BTS / MRT — ปล่อยว่างให้ระบบหาให้อัตโนมัติ)
                </label>
                <input
                  type="text"
                  value={
                    form.transit_parking === 'ดูเส้นทางใน Google Maps'
                      ? ''
                      : form.transit_parking
                  }
                  onChange={(e) =>
                    setForm({ ...form, transit_parking: e.target.value })
                  }
                  placeholder="ปล่อยว่างได้ ระบบจะเชื่อม BTS/MRT ใกล้สุดให้เอง"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
                {(() => {
                  const latVal = Number.parseFloat(form.lat);
                  const lngVal = Number.parseFloat(form.lng);
                  if (Number.isNaN(latVal) || Number.isNaN(lngVal)) return null;
                  const nearest = findNearestTransitStation(latVal, lngVal, 2.5);
                  return (
                    <p className="mt-1 text-[11px] text-[#97A3B5]">
                      {nearest
                        ? `พบสถานีใกล้สุดอัตโนมัติ: ${nearest.station.name} (~${formatDistanceKm(nearest.distanceKm)})`
                        : 'ไม่พบ BTS/MRT ในระยะ 2.5 กม. — ระบบจะซ่อนแถวรถไฟฟ้าให้'}
                    </p>
                  );
                })()}
              </div>
            </div>

            {/* Game Systems */}
            <div>
              <span className="block text-xs font-medium text-[#C6CDD8] mb-1.5">
                ระบบเกมที่รองรับ
              </span>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {Array.from(new Set([...PRESET_SYSTEMS, ...form.systems])).map((sys) => {
                  const active = form.systems.includes(sys);
                  return (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => toggleSystem(sys)}
                      aria-pressed={active}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#D98A1C] text-[#13171D] border-[#D98A1C]'
                          : 'bg-[#161B23] text-[#C6CDD8] border-[#394457] hover:border-[#64748B]'
                      }`}
                    >
                      {sys}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.customSystem}
                  onChange={(e) => setForm({ ...form, customSystem: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSystem();
                    }
                  }}
                  placeholder="เพิ่มระบบเกมอื่น เช่น Fabula Ultima"
                  className="flex-1 h-10 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-xs text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSystem}
                  className="min-h-[40px] px-3 rounded-lg bg-[#2A3342] hover:bg-[#394457] text-xs font-semibold text-[#EFECE6] cursor-pointer"
                >
                  เพิ่มระบบ
                </button>
              </div>
            </div>
          </fieldset>

          {/* Section 3: Store Atmosphere Photos */}
          <fieldset className="space-y-3 pt-2 border-t border-[#2D3646]">
            <legend className="text-xs font-bold text-[#F2C679] mb-1">
              3. ภาพบรรยากาศในร้าน ({form.photos.length}/{MAX_PHOTOS} รูป)
            </legend>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg bg-[#181D26] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#EFECE6] cursor-pointer transition-colors">
                <ImagePlus className="w-4 h-4 text-[#D98A1C]" aria-hidden="true" />
                <span>{uploading ? 'กำลังประมวลผลรูป...' : 'อัปโหลดรูปบรรยากาศจากเครื่อง'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => handlePhotosUpload(e.target.files)}
                />
              </label>

              <div className="flex-1 min-w-[200px] flex gap-1.5">
                <input
                  type="url"
                  value={form.photoUrlInput}
                  onChange={(e) => setForm({ ...form, photoUrlInput: e.target.value })}
                  placeholder="หรือวางลิงก์รูป (https://...)"
                  className="flex-1 h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-xs text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="min-h-[44px] px-3 rounded-lg bg-[#2A3342] hover:bg-[#394457] text-xs font-semibold text-[#EFECE6] cursor-pointer"
                >
                  เพิ่มลิงก์
                </button>
              </div>
            </div>

            {form.photos.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {form.photos.map((photo, idx) => (
                  <div
                    key={`${photo.slice(0, 24)}-${idx}`}
                    className="relative aspect-square rounded-lg overflow-hidden border border-[#394457] bg-[#13171D] group"
                  >
                    <img
                      src={photo}
                      alt={`ภาพบรรยากาศร้าน ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      aria-label={`ลบรูปที่ ${idx + 1}`}
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-[#13171D]/85 text-[#EFECE6] hover:bg-[#DC2626] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </fieldset>

          {/* Section 4: Map Coordinates & Links */}
          <fieldset className="space-y-3 pt-2 border-t border-[#2D3646]">
            <legend className="text-xs font-bold text-[#F2C679] mb-1">
              4. พิกัดแผนที่และช่องทางติดต่อ
            </legend>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                <Link2 className="w-3.5 h-3.5 text-[#97A3B5]" aria-hidden="true" />
                <span>ลิงก์ Google Maps (วางลิงก์ที่มี @lat,lng จะดึงพิกัดให้อัตโนมัติ)</span>
              </label>
              <input
                type="url"
                value={form.google_maps_url}
                onChange={(e) => handleGoogleMapsUrlChange(e.target.value)}
                placeholder="https://www.google.com/maps/place/..."
                className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  Latitude <span className="text-[#D98A1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.lat}
                  onChange={(e) => handleLatInputChange(e.target.value)}
                  placeholder="วาง 13.5998, 100.6194 ได้เลย"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] tabular-nums focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  Longitude <span className="text-[#D98A1C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.lng}
                  onChange={(e) => setForm({ ...form, lng: e.target.value })}
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] tabular-nums focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="col-span-2 sm:col-span-1 min-h-[44px] px-3 rounded-lg bg-[#181D26] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#7DD3FC] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ใช้พิกัดฉัน</span>
              </button>
            </div>

            {coordsNotice && (
              <p className="text-xs text-[#7DD3FC]">{coordsNotice}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  เพจร้าน (Facebook URL)
                </label>
                <input
                  type="url"
                  value={form.facebook_url}
                  onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                  placeholder="https://www.facebook.com/..."
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  Community ร้าน (Line OA / Discord / กลุ่ม URL)
                </label>
                <input
                  type="url"
                  value={form.booking_contact_url}
                  onChange={(e) =>
                    setForm({ ...form, booking_contact_url: e.target.value })
                  }
                  placeholder="https://line.me/... หรือ https://discord.gg/..."
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                  <Phone className="w-3.5 h-3.5 text-[#97A3B5]" aria-hidden="true" />
                  <span>เบอร์โทรติดต่อ</span>
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="เช่น 081-234-5678"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none tabular-nums"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#C6CDD8] mb-1">
                  <QrCode className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                  <span>ภาพ QR เข้ากลุ่ม Line</span>
                </label>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-[#181D26] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#EFECE6] cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                    <span>อัปโหลด QR</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        void handleLineQrUpload(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <input
                    type="url"
                    value={form.line_qr_url.startsWith('data:') ? '' : form.line_qr_url}
                    onChange={(e) =>
                      setForm({ ...form, line_qr_url: e.target.value })
                    }
                    placeholder={
                      form.line_qr_url.startsWith('data:')
                        ? 'อัปโหลดภาพ QR แล้ว'
                        : 'หรือวาง URL ภาพ QR'
                    }
                    className="flex-1 min-w-0 h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-xs text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                  />
                  {form.line_qr_url && (
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-[#394457] bg-[#FFFFFF] shrink-0">
                      <img
                        src={form.line_qr_url}
                        alt="ตัวอย่าง QR เข้ากลุ่ม Line"
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, line_qr_url: '' })}
                        aria-label="ลบภาพ QR Line"
                        className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#13171D] text-[#FCA5A5] flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  หมายเหตุเพิ่มเติม
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="เช่น เปิดเฉพาะ ศ.-อา. / มีเครื่องดื่มและขนมบริการ"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  สถานะร้าน
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as VenueStatus })
                  }
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] focus:border-[#D98A1C] focus:outline-none"
                >
                  <option value="active">เปิดให้บริการ</option>
                  <option value="closed">ปิดให้บริการแล้ว</option>
                </select>
              </div>
            </div>
            {!isAdmin && (
              <div>
                <label className="block text-xs font-medium text-[#C6CDD8] mb-1">
                  ชื่อผู้ส่ง / ช่องทางติดต่อกลับ (ไม่บังคับ — สำหรับให้แอดมินตรวจสอบ)
                </label>
                <input
                  type="text"
                  value={submittedBy}
                  onChange={(e) => setSubmittedBy(e.target.value)}
                  placeholder="เช่น ชื่อเล่น / Line ID / ชื่อเพจร้าน"
                  className="w-full h-11 px-3 rounded-lg bg-[#161B23] border border-[#394457] text-sm text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
              </div>
            )}
          </fieldset>
        </form>

        {/* Modal Footer */}
        <div className="shrink-0 bg-[#181D26] border-t border-[#2D3646] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isAdmin && mode === 'edit' && form.id && (
              <button
                type="button"
                onClick={handleDeleteCurrent}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-[#2A1B1E] hover:bg-[#3D2227] border border-[#6E323A] text-xs font-semibold text-[#FCA5A5] cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ลบร้านนี้</span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={onExportJson}
                title="ดาวน์โหลดไฟล์ venues.json ทั้งหมดเพื่อนำไปวางแทนที่ในโปรเจกต์"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg bg-[#212834] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#C6CDD8] cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">ส่งออก venues.json</span>
                <span className="sm:hidden">Export JSON</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-lg bg-[#212834] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#C6CDD8] cursor-pointer transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="venue-editor-form"
              disabled={uploading}
              className="min-h-[44px] px-5 rounded-lg bg-[#D98A1C] hover:bg-[#E59A2C] active:bg-[#C27812] text-[#13171D] text-sm font-bold cursor-pointer transition-colors disabled:opacity-60"
            >
              {isAdmin
                ? mode === 'create'
                  ? 'บันทึกร้านใหม่'
                  : 'บันทึกการแก้ไข'
                : 'ส่งคำขอเพื่อรออนุมัติ'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
