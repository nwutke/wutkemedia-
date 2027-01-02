import { loadAvailability } from "@/lib/availability";

export async function GET() {
  try {
    const availability = await loadAvailability();
    return Response.json(availability, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Availability is unavailable.";
    return Response.json(
      { error: message },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
