import { requireAdmin } from "@/lib/admin-auth";
import { isSlotTime } from "@/lib/booking";

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  let body: { blocked_date?: string; slot_time?: string | null; reason?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Send the blocked date as JSON." }, { status: 400 });
  }

  const date = body.blocked_date?.trim() ?? "";
  const slot = body.slot_time?.trim() || null;
  const reason = body.reason?.trim() || null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json({ error: "Choose a date to block." }, { status: 400 });
  }
  if (slot && !isSlotTime(slot)) {
    return Response.json({ error: "Slot time must look like 17:30." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("blocked_dates").insert({
    blocked_date: date,
    slot_time: slot,
    reason,
  });
  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  const id = new URL(request.url).searchParams.get("id")?.trim() ?? "";
  if (!id) return Response.json({ error: "Missing blocked date." }, { status: 400 });

  const { error } = await auth.supabase.from("blocked_dates").delete().eq("id", id);
  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ ok: true });
}
