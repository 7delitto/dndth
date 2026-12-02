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
  price_range: string;
  transit_parking: string;
  google_maps_url: string;
  facebook_url: string;
  booking_contact_url?: string;
  last_verified: string;
  status: VenueStatus;
  notes?: string;
}

export interface VenueFilters {
  query: string;
  province: string;
  hasGmOnly: boolean;
  privateRoomOnly: boolean;
  system: string;
  showClosed: boolean;
}

export interface VenueLoadResult {
  venues: Venue[];
  source: 'sheets' | 'local';
  fallbackNotice?: string;
}
