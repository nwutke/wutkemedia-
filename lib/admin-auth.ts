import { adminEmails, createUserClient } from "@/lib/supabase";

export async function requireAdmin(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim()
    : "";
  if (!token) {
    return { error: Response.json({ error: "Sign in required." }, { status: 401 }) };
  }

  const supabase = createUserClient(token);
  if (!supabase) {
    return {
      error: Response.json(
        { error: "Admin sign-in is not configured." },
        { status: 503 },
      ),
    };
  }

  const { data, error } = await supabase.auth.getUser(token);
  const email = data.user?.email?.trim().toLowerCase() ?? "";
  if (error || !data.user || !adminEmails().has(email)) {
    return { error: Response.json({ error: "Not authorized." }, { status: 403 }) };
  }

  return { supabase, email };
}
