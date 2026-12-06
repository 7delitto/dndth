/**
 * Dndth — Central Low-Maintenance Configuration
 *
 * 1. Publish your Google Sheet to the web as CSV (File -> Share -> Publish to web -> CSV)
 *    and paste the URL into GOOGLE_SHEETS_CSV_URL below.
 *    Leave it empty ("") to use the bundled local fallback in src/data/venues.json.
 *
 * 2. Paste your community Google Form URLs into SUBMIT_VENUE_FORM_URL and REPORT_ISSUE_FORM_URL.
 *    To auto-fill the venue name in the issue-report form, set REPORT_ISSUE_VENUE_FIELD_PARAM
 *    to your Google Form's pre-fill entry parameter (e.g. "entry.1234567890").
 */
export const APP_CONFIG = {
  /**
   * Google Maps JavaScript API Key.
   * Leave empty ("") to use OpenStreetMap; paste your AIza... key to use real Google Maps.
   */
  GOOGLE_MAPS_API_KEY: 'AIzaSyBQlnu5ya0EK7CC6cHkVhV4jFI6XgeRXG0',

  /** Published Google Sheets CSV URL. Empty string falls back to src/data/venues.json. */
  GOOGLE_SHEETS_CSV_URL: '',

  /** Google Form URL for "+ เพิ่มร้าน / อัปเดตข้อมูล" in the top header. */
  SUBMIT_VENUE_FORM_URL:
    'https://docs.google.com/forms/d/e/YOUR_SUBMIT_VENUE_FORM_ID/viewform',

  /** Google Form URL for "แจ้งข้อมูลคลาดเคลื่อน / ร้านปิด" inside each venue detail view. */
  REPORT_ISSUE_FORM_URL:
    'https://docs.google.com/forms/d/e/YOUR_REPORT_ISSUE_FORM_ID/viewform',

  /**
   * Optional Google Forms pre-fill field key (e.g. "entry.123456789").
   * Get it from Google Forms -> 3-dot menu -> Get pre-filled link.
   */
  REPORT_ISSUE_VENUE_FIELD_PARAM: 'entry.123456789',

  /**
   * Admin PIN to unlock the in-app Approval Queue ("แอดมิน").
   * Change this to your own private code before deploying publicly.
   */
  ADMIN_PIN: '1234',

  /**
   * Optional webhook URL (e.g. Discord Webhook or Google Apps Script) to receive
   * notifications whenever a visitor submits a new venue or edit request.
   */
  SUBMISSION_WEBHOOK_URL: '',

  /** Default map viewport centered across Thailand / Bangkok. */
  DEFAULT_MAP_CENTER: [13.7367, 100.5631] as [number, number],
  DEFAULT_MAP_ZOOM: 11,
} as const;

export function buildReportIssueUrl(venueName: string): string {
  const baseUrl = APP_CONFIG.REPORT_ISSUE_FORM_URL.trim();
  if (!baseUrl) return '#';

  try {
    const url = new URL(baseUrl);
    if (APP_CONFIG.REPORT_ISSUE_VENUE_FIELD_PARAM) {
      url.searchParams.set('usp', 'pp_url');
      url.searchParams.set(APP_CONFIG.REPORT_ISSUE_VENUE_FIELD_PARAM, venueName);
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export function isPlaceholderFormUrl(url: string): boolean {
  return url.includes('YOUR_SUBMIT_VENUE_FORM_ID') || url.includes('YOUR_REPORT_ISSUE_FORM_ID');
}
