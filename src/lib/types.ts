// Shapes returned by the Rihla API (duplicated on purpose: the web and API repos are independent).
export type Role = "customer" | "vendor" | "admin";
export type Category =
  | "desert_safari"
  | "yacht_charter"
  | "dhow_cruise"
  | "hot_air_balloon"
  | "water_sports"
  | "hatta_adventures"
  | "city_culture"
  | "sky_adventures";
export const CATEGORIES: Category[] = [
  "desert_safari",
  "yacht_charter",
  "dhow_cruise",
  "hot_air_balloon",
  "water_sports",
  "hatta_adventures",
  "city_culture",
  "sky_adventures",
];
export type BookingStatus = "held" | "confirmed" | "completed" | "cancelled" | "expired";
export type BookingMode = "per_seat" | "private";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  vendor: { id: string; name: string; slug: string; status: string } | null;
}

export interface ExperienceCard {
  id: string;
  slug: string;
  category: Category;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  image: string | null;
  priceFils: number;
  bookingMode: BookingMode;
  durationMinutes: number;
  ratingAvg: number;
  reviewCount: number;
  vendorName: string;
  nextAvailableAt: string | null;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  authorName: string;
}

export interface ExperienceDetail {
  id: string;
  slug: string;
  category: Category;
  status: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  descriptionEn: string;
  descriptionAr: string;
  inclusionsEn: string[];
  inclusionsAr: string[];
  images: string[];
  durationMinutes: number;
  meetingPointName: string;
  meetingPointNameAr: string;
  latitude: number;
  longitude: number;
  priceFils: number;
  bookingMode: BookingMode;
  maxGuestsPerBooking: number;
  freeCancellationHours: number;
  ratingAvg: number;
  reviewCount: number;
  vendor: { id: string; name: string; slug: string; description: string | null };
  reviews: Review[];
  ratingDistribution: { rating: number; count: number }[];
}

export interface Slot {
  id: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  booked: number;
  remaining: number;
}

export interface Booking {
  id: string;
  code: string;
  status: BookingStatus;
  guests: number;
  units: number;
  unitPriceFils: number;
  totalFils: number;
  refundedFils: number;
  expiresAt: string | null;
  createdAt: string;
  checkedInAt: string | null;
  slot: { id: string; startsAt: string; endsAt: string };
  experience: {
    id: string;
    slug: string;
    titleEn: string;
    titleAr: string;
    category: Category;
    image: string | null;
    meetingPointName: string;
    meetingPointNameAr: string;
    latitude: number;
    longitude: number;
    durationMinutes: number;
    bookingMode: BookingMode;
    freeCancellationHours: number;
  };
  vendor: { id: string; name: string };
  customer: { id: string; name: string; email: string };
  ticket: { code: string; qrPayload: string } | null;
  cancellation: { allowed: boolean; reason: string; refundFils: number; freeUntil: string };
  review: { id: string; rating: number; comment: string } | null;
  canReview: boolean;
}

export interface ApiErrorBody {
  statusCode: number;
  code: string;
  message: string;
  details?: unknown;
}
