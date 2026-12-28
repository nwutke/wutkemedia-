import { requireAdmin } from "@/lib/admin-auth";

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  let body: { id?: string; status?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Send the booking update as JSON." }, { status: 400 });
  }

  const id = body.id?.trim() ?? "";
  const status = body.status?.trim() ?? "";
  if (!id || (status !== "completed" && status !== "cancelled" && status !== "confirmed")) {
    return Response.json({ error: "Choose a booking and a valid status." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("bookings").update({ status }).eq("id", id);
  if (error?.code === "23505") {
    return Response.json(
      { error: "That slot already has a confirmed booking." },
      { status: 409 },
    );
  }
  if (error) return Response.json({ error: error.message }, { status: 502 });
  return Response.json({ ok: true });
}
