import {
  fetchCoachSeats,
  fetchStations,
  fetchTrainCoaches,
  fetchTrainSchedule,
  type Booking,
} from "./api";

/**
 * Display-ready view of a booking.
 *
 * A backend booking stores IDs (trainId, coachId, seatIds), not names. This
 * model is built from the booking plus optional public metadata (schedule,
 * stations, coaches, seat map). Every extra is optional: if a public call
 * fails, the real IDs remain as safe fallbacks and the booking stays visible.
 */
export type BookingDisplayData = {
  trainId: string;
  trainName: string | null;
  from: string | null;
  to: string | null;
  journeyDate: string;
  coachId: string;
  coachCode: string | null;
  coachClass: string | null;
  seatIds: string[];
  /** Real seat numbers where available; otherwise the original seat IDs. */
  seatLabels: string[];
  passengerCount: number;
};

const journeyDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const timestampFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Safe fallback built only from fields stored on the booking itself. */
export function fallbackBookingDisplay(booking: Booking): BookingDisplayData {
  return {
    trainId: booking.trainId,
    trainName: null,
    from: null,
    to: null,
    journeyDate: booking.journeyDate,
    coachId: booking.coachId,
    coachCode: null,
    coachClass: null,
    seatIds: [...booking.seatIds],
    seatLabels: [...booking.seatIds],
    passengerCount: booking.seatIds.length,
  };
}

/**
 * Enrich a booking with public, read-only metadata for display.
 *
 * Never throws: each source settles independently, so a schedule or seat-map
 * outage cannot hide the booking or its payment controls.
 */
export async function loadBookingDisplay(booking: Booking): Promise<BookingDisplayData> {
  const fallback = fallbackBookingDisplay(booking);

  const [scheduleResult, stationsResult, coachesResult, seatsResult] =
    await Promise.allSettled([
      fetchTrainSchedule(booking.trainId),
      fetchStations(),
      fetchTrainCoaches(booking.trainId),
      fetchCoachSeats(booking.coachId),
    ]);

  const stationNames = new Map<string, string>();
  if (stationsResult.status === "fulfilled") {
    for (const station of stationsResult.value) {
      stationNames.set(station.id, station.name);
    }
  }

  let trainName: string | null = null;
  let from: string | null = null;
  let to: string | null = null;

  if (scheduleResult.status === "fulfilled") {
    const schedule = scheduleResult.value;
    trainName = schedule.name.trim() || null;

    // The booking does not store the originally searched segment, so show the
    // train's full scheduled route from the server's ordered stop list.
    if (schedule.stops.length >= 2) {
      const firstStop = schedule.stops[0];
      const lastStop = schedule.stops[schedule.stops.length - 1];
      if (firstStop && lastStop) {
        from = stationNames.get(firstStop.stationId) ?? firstStop.stationId;
        to = stationNames.get(lastStop.stationId) ?? lastStop.stationId;
      }
    }
  }

  let coachCode: string | null = null;
  let coachClass: string | null = null;
  if (coachesResult.status === "fulfilled") {
    const coach = coachesResult.value.find((item) => item.id === booking.coachId);
    if (coach) {
      coachCode = coach.code;
      coachClass = coach.classType;
    }
  }

  const seatNumbers = new Map<string, number>();
  if (seatsResult.status === "fulfilled") {
    for (const seat of seatsResult.value.seats) {
      seatNumbers.set(seat.id, seat.number);
    }
  }

  const resolvedSeats = booking.seatIds.map((seatId) => {
    const number = seatNumbers.get(seatId);
    return { seatId, number };
  });
  const allSeatsNumbered = resolvedSeats.every((seat) => seat.number !== undefined);
  const seatLabels = allSeatsNumbered
    ? resolvedSeats
        .map((seat) => seat.number as number)
        .sort((a, b) => a - b)
        .map((number) => String(number))
    : resolvedSeats.map((seat) =>
        seat.number !== undefined ? String(seat.number) : seat.seatId,
      );

  return {
    ...fallback,
    trainName,
    from,
    to,
    coachCode,
    coachClass,
    seatLabels,
  };
}

/** Header label for the train: real name when available, otherwise its ID. */
export function trainLabel(display: BookingDisplayData): string {
  return display.trainName ?? display.trainId;
}

/** "Wed, 31 Dec 2026" from a YYYY-MM-DD journey date without timezone drift. */
export function formatJourneyDate(value: string): string {
  const match = DATE_ONLY.exec(value.trim());
  if (!match) return value || "—";

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return value;
  }

  return journeyDateFormatter.format(date);
}

/** Local date + time for an ISO timestamp, with the raw value as fallback. */
export function formatTimestamp(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return timestampFormatter.format(parsed);
}

/** "Coach C · Business" when known, otherwise the real backend coach ID. */
export function formatCoachLabel(display: BookingDisplayData): string {
  if (!display.coachCode) return display.coachId;
  if (!display.coachClass) return `Coach ${display.coachCode}`;
  const className =
    display.coachClass.charAt(0).toUpperCase() + display.coachClass.slice(1);
  return `Coach ${display.coachCode} · ${className}`;
}

/** "Seats 12, 14" when known, otherwise the original seat IDs. */
export function formatSeatNumbers(display: BookingDisplayData): string {
  if (display.seatLabels.length === 0) return "—";
  const seatWord = display.seatLabels.length === 1 ? "Seat" : "Seats";
  return `${seatWord} ${display.seatLabels.join(", ")}`;
}

/** Coach + seats for compact information rows. */
export function formatSeatAssignment(display: BookingDisplayData): string {
  if (display.seatLabels.length === 0) return formatCoachLabel(display);
  return `${formatCoachLabel(display)} · ${formatSeatNumbers(display)}`;
}

/** Full scheduled route label when both endpoints are known. */
export function formatRoute(display: BookingDisplayData): string | null {
  if (!display.from || !display.to) return null;
  return `${display.from} → ${display.to}`;
}
