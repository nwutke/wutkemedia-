import { realEstatePrices } from "@/lib/content";

export const BOOKING_CITIES = [
  "Port Alberni",
  "Parksville",
  "Qualicum Beach",
  "Ucluelet",
  "Tofino",
  "Nanaimo",
  "Other",
] as const;

export type BookingCity = (typeof BOOKING_CITIES)[number];

export const bookingPackages = [
  {
    id: "full-listing",
    name: "Full Listing Package",
    detail: "Photos, Drone Photos, Floor Plans, Video Tour",
    priceCents: realEstatePrices.fullPackage * 100,
    startingAt: false,
  },
  {
    id: "photos-only",
    name: "Photos Only",
    detail: "Listing photographs",
    priceCents: realEstatePrices.photosOnly * 100,
    startingAt: false,
  },
  {
    id: "floor-plan-under-2000",
    name: "Floor Plan (up to 2,000 sq ft)",
    detail: "Up to 2,000 sq ft",
    priceCents: realEstatePrices.floorPlanUpTo * 100,
    startingAt: false,
  },
  {
    id: "floor-plan-over-2000",
    name: "Floor Plan (over 2,000 sq ft)",
    detail: "Over 2,000 sq ft",
    priceCents: realEstatePrices.floorPlanOver * 100,
    startingAt: false,
  },
  {
    id: "video-tour",
    name: "Video Tour",
    detail: "Starting at",
    priceCents: realEstatePrices.videoTourFrom * 100,
    startingAt: true,
  },
] as const;

export type BookingPackageId = (typeof bookingPackages)[number]["id"];

export type PublicBookingSettings = {
  timezone: string;
  min_notice_hours: number;
  max_days_ahead: number;
  default_duration_minutes: number;
  home_city: string;
  travel_fee_cents: number;
};

export type AvailabilityRule = {
  day_of_week: number;
  enabled: boolean;
  slots: string[];
  duration_minutes: number;
};

export type BlockedDate = {
  id?: string;
  blocked_date: string;
  slot_time: string | null;
  reason?: string | null;
};

export type BookedSlot = {
  booking_date: string;
  start_time: string;
};

export type AvailabilityDay = {
  date: string;
  weekday: number;
  slots: {
    time: string;
    durationMinutes: number;
    available: boolean;
  }[];
};

export type AvailabilityResponse = {
  source: "supabase" | "fallback";
  settings: PublicBookingSettings;
  days: AvailabilityDay[];
};

export const fallbackSettings: PublicBookingSettings = {
  timezone: "America/Vancouver",
  min_notice_hours: 24,
  max_days_ahead: 30,
  default_duration_minutes: 60,
  home_city: "Port Alberni",
  travel_fee_cents: 7500,
};

export const fallbackRules: AvailabilityRule[] = [
  { day_of_week: 0, enabled: false, slots: [], duration_minutes: 60 },
  { day_of_week: 1, enabled: true, slots: ["17:30"], duration_minutes: 60 },
  { day_of_week: 2, enabled: true, slots: ["17:30"], duration_minutes: 60 },
  { day_of_week: 3, enabled: true, slots: ["17:30"], duration_minutes: 60 },
  { day_of_week: 4, enabled: true, slots: ["17:30"], duration_minutes: 60 },
  { day_of_week: 5, enabled: true, slots: ["17:30"], duration_minutes: 60 },
  { day_of_week: 6, enabled: false, slots: [], duration_minutes: 60 },
];

const packageAliases: Record<string, BookingPackageId> = {
  "floor-plan-up-to": "floor-plan-under-2000",
  "floor-plan-over": "floor-plan-over-2000",
};

export function getPackage(id: string) {
  const canonical = packageAliases[id] ?? id;
  return bookingPackages.find((item) => item.id === canonical) ?? null;
}

export function togglePackageSelection(
  current: BookingPackageId[],
  id: BookingPackageId,
) {
  if (current.includes(id)) {
    return current.filter((item) => item !== id);
  }
  if (id === "full-listing") return ["full-listing"] as BookingPackageId[];

  let next = current.filter((item) => item !== "full-listing");
  if (id === "floor-plan-under-2000") {
    next = next.filter((item) => item !== "floor-plan-over-2000");
  }
  if (id === "floor-plan-over-2000") {
    next = next.filter((item) => item !== "floor-plan-under-2000");
  }
  return [...next, id];
}

export function resolvePackageSelection(ids: string[]) {
  const resolved: (typeof bookingPackages)[number][] = [];
  for (const id of ids) {
    const selected = getPackage(id.trim());
    if (!selected) return { error: "Choose a valid service." };
    if (!resolved.some((item) => item.id === selected.id)) resolved.push(selected);
  }
  if (resolved.length === 0) return { error: "Select at least one service." };

  const selectedIds = resolved.map((item) => item.id);
  if (selectedIds.includes("full-listing") && selectedIds.length > 1) {
    return { error: "The Full Listing Package already includes the other services." };
  }
  if (
    selectedIds.includes("floor-plan-under-2000") &&
    selectedIds.includes("floor-plan-over-2000")
  ) {
    return { error: "Choose only one floor plan." };
  }

  return {
    packages: resolved,
    packageId: resolved.map((item) => item.id).join(","),
    packageName: resolved.map((item) => item.name).join(" + "),
    basePriceCents: resolved.reduce((sum, item) => sum + item.priceCents, 0),
    startingAt: resolved.some((item) => item.startingAt),
  };
}

export function formatCad(cents: number) {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

export function travelFeeForCity(
  city: string,
  settings: Pick<PublicBookingSettings, "home_city" | "travel_fee_cents">,
) {
  return city.trim().toLowerCase() === settings.home_city.trim().toLowerCase()
    ? 0
    : settings.travel_fee_cents;
}

export function todayInZone(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

function zoneOffsetMs(instant: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(instant)
      .map((part) => [part.type, part.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return asUtc - instant.getTime();
}

export function zonedLocalToUtc(date: string, time: string, timeZone: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const first = new Date(utcGuess - zoneOffsetMs(new Date(utcGuess), timeZone));
  return new Date(utcGuess - zoneOffsetMs(first, timeZone));
}

export function weekdayInZone(date: string, timeZone: string) {
  const instant = zonedLocalToUtc(date, "12:00", timeZone);
  const label = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(instant);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(label);
}

export function formatSlotLabel(time: string, durationMinutes: number) {
  const start = formatClock(time);
  const end = formatClock(addMinutes(time, durationMinutes));
  return `${start} – ${end}`;
}

export function formatClock(time: string) {
  const [hourText, minute] = time.split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${suffix}`;
}

export function addMinutes(time: string, minutes: number) {
  const [hour, minute] = time.split(":").map(Number);
  const total = hour * 60 + minute + minutes;
  const wrapped = ((total % (24 * 60)) + 24 * 60) % (24 * 60);
  const nextHour = Math.floor(wrapped / 60);
  const nextMinute = wrapped % 60;
  return `${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`;
}

export function isSlotTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function buildAvailabilityDays(input: {
  settings: PublicBookingSettings;
  rules: AvailabilityRule[];
  blocked: BlockedDate[];
  booked: BookedSlot[];
  now?: Date;
}): AvailabilityDay[] {
  const now = input.now ?? new Date();
  const today = todayInZone(input.settings.timezone, now);
  const rules = new Map(input.rules.map((rule) => [rule.day_of_week, rule]));
  const booked = new Set(
    input.booked.map((slot) => `${slot.booking_date}T${slot.start_time}`),
  );
  const days: AvailabilityDay[] = [];

  for (let offset = 0; offset <= input.settings.max_days_ahead; offset += 1) {
    const date = addDays(today, offset);
    const weekday = weekdayInZone(date, input.settings.timezone);
    const rule = rules.get(weekday);
    const duration =
      rule?.duration_minutes || input.settings.default_duration_minutes;
    const dayBlocks = input.blocked.filter((item) => item.blocked_date === date);
    const wholeDayBlocked = dayBlocks.some((item) => !item.slot_time);
    const slots =
      rule?.enabled && !wholeDayBlocked
        ? rule.slots.filter(isSlotTime).map((time) => {
            const start = zonedLocalToUtc(date, time, input.settings.timezone);
            const noticeMs = input.settings.min_notice_hours * 60 * 60 * 1000;
            const blocked = dayBlocks.some((item) => item.slot_time === time);
            const taken = booked.has(`${date}T${time}`);
            const tooSoon = start.getTime() < now.getTime() + noticeMs;
            return {
              time,
              durationMinutes: duration,
              available: !blocked && !taken && !tooSoon,
            };
          })
        : [];

    days.push({ date, weekday, slots });
  }

  return days;
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}
