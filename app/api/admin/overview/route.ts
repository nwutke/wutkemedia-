import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  const [rules, settings, blocked, bookings] = await Promise.all([
    auth.supabase
      .from("availability_rules")
      .select("day_of_week, enabled, slots, duration_minutes, updated_at")
      .order("day_of_week"),
    auth.supabase
      .from("booking_settings")
      .select(
        "id, timezone, min_notice_hours, max_days_ahead, default_duration_minutes, home_city, travel_fee_cents, calendar_token, updated_at",
      )
      .eq("id", 1)
      .maybeSingle(),
    auth.supabase
      .from("blocked_dates")
      .select("id, blocked_date, slot_time, reason, created_at")
      .order("blocked_date"),
    auth.supabase
      .from("bookings")
      .select(
        "id, booking_date, start_time, duration_minutes, timezone, package_id, package_name, base_price_cents, city, travel_fee_cents, total_price_cents, client_name, client_email, client_phone, property_address, notes, status, created_at",
      )
      .order("booking_date", { ascending: false })
      .order("start_time", { ascending: false }),
  ]);

  const failure = rules.error || settings.error || blocked.error || bookings.error;
  if (failure) {
    return Response.json({ error: failure.message }, { status: 502 });
  }

  return Response.json({
    rules: rules.data ?? [],
    settings: settings.data,
    blocked: blocked.data ?? [],
    bookings: bookings.data ?? [],
  });
}
