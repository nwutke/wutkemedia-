import { requireAdmin } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase.rpc("rotate_calendar_token");
  if (error) {
    const status = error.code === "42501" ? 403 : 502;
    return Response.json({ error: error.message }, { status });
  }

  return Response.json({ calendar_token: data });
}
