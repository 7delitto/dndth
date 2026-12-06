export type VenueStatus = 'active' | 'closed';

export interface Venue {
  id: string;
  name: string;
  province: string;
  district: string;
  lat: number;
  lng: number;
  logo_url?: string;
  has_gm: boolean;
  private_room: boolean;
  systems: string[];
  /** Price per person per session (e.g. "350 บาท/คน/Session") */
  price_range: string;
  /** Advance booking lead time (e.g. "ล่วงหน้า 3 วัน") */
  advance_booking_days?: string;
  /** Opening hours & closed days (e.g. "13:00–22:00 (หยุดวันจันทร์)") */
  opening_hours?: string;
  /** Food & drink policy (e.g. "มีอาหาร/เครื่องดื่มขาย · นำอาหารเข้าได้") */
  food_drink?: string;
  /** Dedicated parking information (e.g. "มีที่จอดรถในโครงการ") */
  parking?: string;
  /** BTS/MRT transit & access info */
  transit_parking: string;
  /** Store atmosphere photo URLs or compressed data URLs */
  photos?: string[];
  google_maps_url: string;
  facebook_url: string;
  booking_contact_url?: string;
  /** Contact phone number (e.g. "081-234-5678") */
  phone?: string;
  /** Line group / Line OA QR code image URL or compressed data URL */
  line_qr_url?: string;
  last_verified: string;
  status: VenueStatus;
  notes?: string;
}

export interface VenueFilters {
  query: string;
  province: string;
  hasGmOnly: boolean;
  privateRoomOnly: boolean;
  hasParkingOnly: boolean;
  system: string;
  showClosed: boolean;
}

export interface VenueLoadResult {
  venues: Venue[];
  source: 'sheets' | 'local';
  fallbackNotice?: string;
}
