import { requireAdmin } from "@/lib/admin-auth";
import { isSlotTime } from "@/lib/booking";

type RuleInput = {
  day_of_week?: number;
  enabled?: boolean;
  slots?: string[];
  duration_minutes?: number;
};

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  let body: { rules?: RuleInput[] };
  try {
    body = (await request.json()) as { rules?: RuleInput[] };
  } catch {
    return Response.json({ error: "Send availability as JSON." }, { status: 400 });
  }

  if (!Array.isArray(body.rules) || body.rules.length !== 7) {
    return Response.json({ error: "Send all seven days." }, { status: 400 });
  }

  const rows = [];
  for (const rule of body.rules) {
    const day = Number(rule.day_of_week);
    const duration = Number(rule.duration_minutes);
    const slots = Array.isArray(rule.slots)
      ? [...new Set(rule.slots.map((slot) => slot.trim()).filter(isSlotTime))].sort()
      : [];
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      return Response.json({ error: "Each day must be 0 through 6." }, { status: 400 });
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 480) {
      return Response.json({ error: "Duration must be between 1 and 480 minutes." }, { status: 400 });
    }
    rows.push({
      day_of_week: day,
      enabled: Boolean(rule.enabled),
      slots: rule.enabled ? slots : [],
      duration_minutes: duration,
      updated_at: new Date().toISOString(),
    });
  }

  const { error } = await auth.supabase.from("availability_rules").upsert(rows);
  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ ok: true });
}
