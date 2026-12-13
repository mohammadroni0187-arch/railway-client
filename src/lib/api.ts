/**
 * Thin typed client for the Express booking API (railway-server).
 *
 * The browser calls the API directly, so CORS on the server must allow the
 * Next.js origin — that is configured from `CLIENT_URL` in the server's .env.
 * The base URL can be overridden with `NEXT_PUBLIC_API_URL`; it defaults to
 * the local development port.
 */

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

/** Raised for network failures and non-2xx API responses. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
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
