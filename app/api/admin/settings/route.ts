import { requireAdmin } from "@/lib/admin-auth";

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  let body: {
    min_notice_hours?: number;
    max_days_ahead?: number;
    travel_fee_cents?: number;
    default_duration_minutes?: number;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Send settings as JSON." }, { status: 400 });
  }

  const minNotice = Number(body.min_notice_hours);
  const maxDays = Number(body.max_days_ahead);
  const travelFee = Number(body.travel_fee_cents);
  const duration = Number(body.default_duration_minutes);

  if (!Number.isInteger(minNotice) || minNotice < 0) {
    return Response.json({ error: "Minimum notice must be 0 or more hours." }, { status: 400 });
  }
  if (!Number.isInteger(maxDays) || maxDays < 1 || maxDays > 365) {
    return Response.json({ error: "Maximum days ahead must be between 1 and 365." }, { status: 400 });
  }
  if (!Number.isInteger(travelFee) || travelFee < 0) {
    return Response.json({ error: "Travel fee must be 0 or more cents." }, { status: 400 });
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 480) {
    return Response.json({ error: "Default duration must be between 1 and 480 minutes." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("booking_settings")
    .update({
      min_notice_hours: minNotice,
      max_days_ahead: maxDays,
      travel_fee_cents: travelFee,
      default_duration_minutes: duration,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ ok: true });
}
