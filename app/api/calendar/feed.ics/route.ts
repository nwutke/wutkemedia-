import { buildCalendar, type CalendarBooking } from "@/lib/ics";
import { createAnonClient } from "@/lib/supabase";

function invalidToken() {
  return new Response("Invalid calendar feed token", {
    status: 401,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!token) return invalidToken();

  const supabase = createAnonClient();
  if (!supabase) {
    return new Response("Calendar feed is not configured.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const { data, error } = await supabase.rpc("get_calendar_feed_bookings", {
    p_token: token,
  });

  if (error) {
    const haystack = `${error.code ?? ""} ${error.message ?? ""} ${error.details ?? ""}`;
    if (haystack.includes("28000") || /invalid calendar feed token/i.test(haystack)) {
      return invalidToken();
    }
    return new Response("Calendar feed is unavailable.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const calendar = buildCalendar((data ?? []) as CalendarBooking[]);
  return new Response(calendar, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Disposition": 'inline; filename="wutke-media-shoots.ics"',
    },
  });
}
