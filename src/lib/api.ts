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

/** A scheduled stop as returned by GET /api/v1/trains/:trainId/schedule. */
export type TrainStop = {
  stationId: string;
  arrival: string | null;
  departure: string | null;
};

/** A train's public schedule (id, name and ordered stops). */
export type TrainSchedule = {
  id: string;
  name: string;
  stops: TrainStop[];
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
  status: "confirmed" | "expired";
  createdAt: string;
  /** ISO expiry for unpaid bookings; null for paid bookings that never expire. */
  expiresAt: string | null;
  paymentStatus: "unpaid" | "paid";
  ticketId: string | null;
};

/** Mirrors the backend Mock Payment record. */
export type Payment = {
  id: string;
  bookingId: string;
  method: "mock";
  status: "success" | "failed";
  ticketId: string | null;
  createdAt: string;
};

/** Mirrors the backend demo Ticket record (viewed on the website only). */
export type Ticket = {
  id: string;
  bookingId: string;
  paymentId: string;
  trainId: string;
  trainName: string;
  coachId: string;
  coachCode: string;
  seats: { id: string; number: number }[];
  journeyDate: string;
  issuedAt: string;
  notice: string;
};

/** Mirrors `toCoachSummary()` — the coach list of one train. */
export type CoachSummary = {
  id: string;
  trainId: string;
  code: string;
  classType: "economy" | "business";
  seats: { total: number; available: number; booked: number };
};

/** A seat as returned by GET /api/v1/coaches/:coachId/seats?date=... */
export type CoachSeat = {
  id: string;
  coachId: string;
  number: number;
  status: "available" | "booked" | "held";
};

/** Date-aware seat map: statuses reflect real bookings + active holds. */
export type CoachSeatsResponse = {
  message?: string;
  date?: string;
  seats: CoachSeat[];
  counts?: { available: number; held: number; booked: number };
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

/** Banner text shown on every booking screen. Mirrors the server constant. */
export const DEMO_NOTICE = "DEMO ONLY — NOT VALID FOR TRAVEL.";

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

// --- Public coach/seat readers -----------------------------------------

type CoachesResponse = { message?: string; coaches: CoachSummary[] };
type TrainResponse = { message?: string; train: { id: string; name: string } };
type ScheduleResponse = {
  message?: string;
  trainId: string;
  name: string;
  stops: TrainStop[];
};

/** `GET /api/v1/trains/:trainId` — one train (id + name). */
export function fetchTrain(trainId: string): Promise<{ id: string; name: string }> {
  return getJson<TrainResponse>(
    `/api/v1/trains/${encodeURIComponent(trainId)}`,
  ).then((r) => r.train);
}

/** `GET /api/v1/trains/:trainId/schedule` — ordered stops for a train. */
export function fetchTrainSchedule(trainId: string): Promise<TrainSchedule> {
  return getJson<ScheduleResponse>(
    `/api/v1/trains/${encodeURIComponent(trainId)}/schedule`,
  ).then((r) => ({ id: r.trainId, name: r.name, stops: r.stops ?? [] }));
}

/** `GET /api/v1/trains/:trainId/coaches` — the coaches of one train. */
export function fetchTrainCoaches(trainId: string): Promise<CoachSummary[]> {
  return getJson<CoachesResponse>(
    `/api/v1/trains/${encodeURIComponent(trainId)}/coaches`,
  ).then((r) => r.coaches ?? []);
}

/**
 * `GET /api/v1/coaches/:coachId/seats` — the seat map.
 *
 * Pass `date` to overlay that journey date's real bookings and active holds
 * (expired holds count as available). Without a date the response is the
 * untouched demo data.
 */
export function fetchCoachSeats(
  coachId: string,
  date?: string,
): Promise<CoachSeatsResponse> {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  return getJson<CoachSeatsResponse>(
    `/api/v1/coaches/${encodeURIComponent(coachId)}/seats${query}`,
  );
}

// --- Protected payment + ticket endpoints -------------------------------

type PaymentResponse = { message?: string; payment: Payment; ticket?: Ticket | null };
type TicketResponse = { message?: string; ticket: Ticket };

/**
 * `POST /api/v1/payments` — record a MOCK payment attempt.
 *
 * The server answers 201 for both outcomes, so success must be decided from
 * `payment.status`, never from the HTTP status code.
 */
export function createPayment(
  bookingId: string,
  outcome: "success" | "failure",
): Promise<{ payment: Payment; ticket: Ticket | null }> {
  return authJson<PaymentResponse>("/api/v1/payments", {
    method: "POST",
    body: { bookingId, simulateOutcome: outcome },
  }).then((r) => ({ payment: r.payment, ticket: r.ticket ?? null }));
}

/** `GET /api/v1/payments/:paymentId` — read your own payment attempt. */
export function fetchPayment(paymentId: string): Promise<Payment> {
  return authJson<PaymentResponse>(
    `/api/v1/payments/${encodeURIComponent(paymentId)}`,
    { method: "GET" },
  ).then((r) => r.payment);
}

/** `GET /api/v1/tickets/:ticketId` — view your demo ticket on the website. */
export function fetchTicket(ticketId: string): Promise<Ticket> {
  return authJson<TicketResponse>(
    `/api/v1/tickets/${encodeURIComponent(ticketId)}`,
    { method: "GET" },
  ).then((r) => r.ticket);
}
