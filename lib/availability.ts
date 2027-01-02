import {
  buildAvailabilityDays,
  fallbackRules,
  fallbackSettings,
  type AvailabilityResponse,
  type AvailabilityRule,
  type BlockedDate,
  type BookedSlot,
  type PublicBookingSettings,
} from "@/lib/booking";
import { createAnonClient } from "@/lib/supabase";

function asSettings(value: unknown): PublicBookingSettings | null {
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== "object") return null;
  const settings = row as Partial<PublicBookingSettings>;
  if (
    typeof settings.timezone !== "string" ||
    typeof settings.min_notice_hours !== "number" ||
    typeof settings.max_days_ahead !== "number" ||
    typeof settings.default_duration_minutes !== "number" ||
    typeof settings.home_city !== "string" ||
    typeof settings.travel_fee_cents !== "number"
  ) {
    return null;
  }
  return {
    timezone: settings.timezone,
    min_notice_hours: settings.min_notice_hours,
    max_days_ahead: settings.max_days_ahead,
    default_duration_minutes: settings.default_duration_minutes,
    home_city: settings.home_city,
    travel_fee_cents: settings.travel_fee_cents,
  };
}

export async function loadAvailability(): Promise<AvailabilityResponse> {
  const supabase = createAnonClient();
  if (!supabase) {
    return {
      source: "fallback",
      settings: fallbackSettings,
      days: buildAvailabilityDays({
        settings: fallbackSettings,
        rules: fallbackRules,
        blocked: [],
        booked: [],
      }),
    };
  }

  const settingsResult = await supabase.rpc("get_public_booking_settings");
  const settings = asSettings(settingsResult.data);
  if (settingsResult.error || !settings) {
    throw new Error(settingsResult.error?.message || "Booking settings are unavailable.");
  }

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: settings.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const end = new Date(`${today}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + settings.max_days_ahead);
  const to = end.toISOString().slice(0, 10);

  const [rulesResult, blockedResult, bookedResult] = await Promise.all([
    supabase
      .from("availability_rules")
      .select("day_of_week, enabled, slots, duration_minutes")
      .order("day_of_week"),
    supabase
      .from("blocked_dates")
      .select("blocked_date, slot_time, reason")
      .gte("blocked_date", today)
      .lte("blocked_date", to),
    supabase.rpc("get_booked_slots", { p_from: today, p_to: to }),
  ]);

  if (rulesResult.error) throw new Error(rulesResult.error.message);
  if (blockedResult.error) throw new Error(blockedResult.error.message);
  if (bookedResult.error) throw new Error(bookedResult.error.message);

  return {
    source: "supabase",
    settings,
    days: buildAvailabilityDays({
      settings,
      rules: (rulesResult.data ?? []) as AvailabilityRule[],
      blocked: (blockedResult.data ?? []) as BlockedDate[],
      booked: (bookedResult.data ?? []) as BookedSlot[],
    }),
  };
}
