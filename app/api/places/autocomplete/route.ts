import { autocompletePlaces, getPlacesApiKey } from "@/lib/google-places";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!getPlacesApiKey()) {
    return Response.json({ configured: false, predictions: [] });
  }
  if (query.length < 3) {
    return Response.json({ configured: true, predictions: [] });
  }

  try {
    const predictions = await autocompletePlaces(query.slice(0, 120));
    return Response.json(
      { configured: true, predictions },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("Places autocomplete error:", err instanceof Error ? err.message : err);
    return Response.json(
      { configured: true, predictions: [] },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}
