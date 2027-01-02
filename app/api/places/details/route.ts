import { fetchPlaceDetails, getPlacesApiKey } from "@/lib/google-places";

export async function GET(request: Request) {
  const placeId = new URL(request.url).searchParams.get("placeId")?.trim() ?? "";
  if (!getPlacesApiKey()) {
    return Response.json({ error: "Address lookup is not configured." }, { status: 503 });
  }
  if (!placeId || placeId.length > 256) {
    return Response.json({ error: "Choose an address suggestion." }, { status: 400 });
  }

  try {
    const details = await fetchPlaceDetails(placeId);
    return Response.json(details, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "That address could not be loaded." }, { status: 502 });
  }
}
