/**
 * Thin typed client for the Express booking API (railway-server).
 *
 * The browser calls the API directly, so CORS on the server must allow the
 * Next.js origin — that is configured from `CLIENT_URL` in the server's .env.
 * The base URL can be overridden with `NEXT_PUBLIC_API_URL`; it defaults to
 * the local development port.
 */

import { fetchJwt, getJwt, setJwt } from "./auth-token";

const RAW_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

/** Trimmed API base, e.g. `http://localhost:5000`. */
export const API_BASE = RAW_BASE.replace(/\/+$/, "");

export type Station = {
  id: string;
  name: string;
};

export type TrainResult = {
  id: string;
  name: string;
  departure: string | null;
  arrival: string | null;
};

/** Mirrors the backend SeatHold + the extra fields added by holdView(). */
export type SeatHold = {
  id: string;
  userId: string;
  trainId: string;
  coachId: string;
  seatIds: string[];
  journeyDate: string;
  createdAt: string;
  expiresAt: string;
  bookingId: string | null;
  status: "active" | "expired" | "booked";
  secondsRemaining: number;
};

/** Mirrors the backend Booking record. */
export type Booking = {
  id: string;
  holdId: string;
  userId: string;
  trainId: string;
  coachId: string;
  seatIds: string[];
  journeyDate: string;
  status: "confirmed";
  createdAt: string;
  paymentStatus: "unpaid" | "paid";
  ticketId: string | null;
};

/** Raised for network failures and non-2xx API responses. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Raised when no valid JWT is available, even after a refresh attempt. */
export class AuthError extends ApiError {
  constructor(message: string) {
    super(message, 401);
    this.name = "AuthError";
  }
}

async function getJson<T extends { message?: string }>(path: string): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  } catch {
    throw new ApiError("Could not reach the booking service.", 0);
  }

  const body = (await res.json().catch(() => null)) as T | null;

  if (!res.ok) {
    throw new ApiError(body?.message ?? "The request could not be completed.", res.status);
  }

  if (!body) {
    throw new ApiError("The booking service returned an empty response.", res.status);
  }

  return body;
}

type AuthRequestOptions = {
  method: "GET" | "POST";
  body?: unknown;
};

/**
 * Typed request helper for the four protected booking endpoints.
 *
 * It always sends `Authorization: Bearer <token>`. If Express answers 401,
 * the token is probably expired, so we ask Better Auth for a fresh one and
 * retry exactly once. A second 401 clears the token and raises AuthError.
 */
async function authJson<T extends { message?: string }>(
  path: string,
  options: AuthRequestOptions,
): Promise<T> {
  const send = (currentToken: string | null) => {
    const headers: Record<string, string> = {};
    if (currentToken) headers.Authorization = `Bearer ${currentToken}`;
    if (options.body !== undefined) headers["Content-Type"] = "application/json";

    return fetch(`${API_BASE}${path}`, {
      method: options.method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
    });
  };

  // getJwt() avoids a needless /token call; fetchJwt() handles "signed in but
  // no token in memory yet" (for example after a page reload).
  const token = getJwt() ?? (await fetchJwt());
  if (!token) throw new AuthError("Please sign in to continue.");

  let res: Response;
  try {
    res = await send(token);
  } catch {
    throw new ApiError("Could not reach the booking service.", 0);
  }

  if (res.status === 401) {
    const freshToken = await fetchJwt(true);
    if (!freshToken) {
      setJwt(null);
      throw new AuthError("Your session has expired. Please sign in again.");
    }

    try {
      res = await send(freshToken);
    } catch {
      throw new ApiError("Could not reach the booking service.", 0);
    }

    if (res.status === 401) {
      setJwt(null);
      throw new AuthError("Your session has expired. Please sign in again.");
    }
  }

  const body = (await res.json().catch(() => null)) as T | null;
  if (!res.ok) {
    throw new ApiError(body?.message ?? "The request could not be completed.", res.status);
  }
  if (!body) {
    throw new ApiError("The booking service returned an empty response.", res.status);
  }
  return body;
}

type StationsResponse = { message?: string; stations: Station[] };
type TrainsResponse = { message?: string; trains: TrainResult[] };

/** `GET /api/v1/stations` — the 8 demo stations. */
export function fetchStations(): Promise<Station[]> {
  return getJson<StationsResponse>("/api/v1/stations").then((r) => r.stations ?? []);
}

/** `GET /api/v1/trains?from=&to=&date=` — trains serving the given segment. */
export function searchTrains(
  from: string,
  to: string,
  date: string,
): Promise<TrainResult[]> {
  const query = new URLSearchParams({ from, to, date });
  return getJson<TrainsResponse>(`/api/v1/trains?${query.toString()}`).then(
    (r) => r.trains ?? [],
  );
}

// --- Protected booking endpoints ---------------------------------------
// The server takes the user ID from the verified JWT, so none of these
// requests ever sends a userId field.

type HoldResponse = { message?: string; hold: SeatHold };
type BookingResponse = { message?: string; booking: Booking };

/** `POST /api/v1/seat-holds` — hold seats for the signed-in user. */
export function createSeatHold(
  coachId: string,
  seatIds: string[],
  journeyDate: string,
): Promise<SeatHold> {
  return authJson<HoldResponse>("/api/v1/seat-holds", {
    method: "POST",
    body: { coachId, seatIds, journeyDate },
  }).then((r) => r.hold);
}

/** `GET /api/v1/seat-holds/:holdId` — read your own hold. */
export function fetchSeatHold(holdId: string): Promise<SeatHold> {
  return authJson<HoldResponse>(
    `/api/v1/seat-holds/${encodeURIComponent(holdId)}`,
    { method: "GET" },
  ).then((r) => r.hold);
}

/** `POST /api/v1/bookings` — turn your own hold into a booking. */
export function createBooking(holdId: string): Promise<Booking> {
  return authJson<BookingResponse>("/api/v1/bookings", {
    method: "POST",
    body: { holdId },
  }).then((r) => r.booking);
}

/** `GET /api/v1/bookings/:bookingId` — read your own booking. */
export function fetchBooking(bookingId: string): Promise<Booking> {
  return authJson<BookingResponse>(
    `/api/v1/bookings/${encodeURIComponent(bookingId)}`,
    { method: "GET" },
  ).then((r) => r.booking);
}
