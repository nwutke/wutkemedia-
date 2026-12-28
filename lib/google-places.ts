type AddressComponent = {
  longText?: string;
  long_name?: string;
  types?: string[];
};

export type PlacePrediction = {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
};

export function getPlacesApiKey() {
  return (
    process.env.GOOGLE_PLACES_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ||
    ""
  );
}

function componentName(component: AddressComponent) {
  return component.longText || component.long_name || "";
}

export function extractPlaceAddress(
  formattedAddress: string,
  components: AddressComponent[],
) {
  const part = (type: string) =>
    componentName(components.find((component) => component.types?.includes(type)) ?? {});
  const street = [part("street_number"), part("route")].filter(Boolean).join(" ");
  const city =
    part("locality") ||
    part("administrative_area_level_3") ||
    part("sublocality") ||
    part("sublocality_level_1");

  return {
    streetAddress: street || formattedAddress,
    city,
    formattedAddress,
  };
}

export async function autocompletePlaces(query: string): Promise<PlacePrediction[]> {
  const key = getPlacesApiKey();
  const modern = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
    },
    body: JSON.stringify({
      input: query,
      includedRegionCodes: ["ca"],
      includedPrimaryTypes: ["street_address", "premise", "subpremise", "route"],
      locationBias: {
        circle: {
          center: { latitude: 49.2339, longitude: -124.8055 },
          radius: 50000,
        },
      },
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!modern.ok) {
    const detail = await modern.text();
    let message = detail.slice(0, 300);
    try {
      const parsed = JSON.parse(detail) as { error?: { message?: string; status?: string } };
      message = parsed.error?.message || parsed.error?.status || message;
    } catch {
      // Keep the raw response text when Google does not return JSON.
    }
    console.error("Places autocomplete (New) failed", modern.status, message);
  }

  if (modern.ok) {
    const payload = (await modern.json()) as {
      suggestions?: {
        placePrediction?: {
          placeId?: string;
          text?: { text?: string };
          structuredFormat?: {
            mainText?: { text?: string };
            secondaryText?: { text?: string };
          };
        };
      }[];
    };
    return (payload.suggestions ?? [])
      .map((suggestion) => suggestion.placePrediction)
      .filter((prediction): prediction is NonNullable<typeof prediction> =>
        Boolean(prediction?.placeId),
      )
      .map((prediction) => ({
        placeId: prediction.placeId ?? "",
        description: prediction.text?.text ?? "",
        mainText: prediction.structuredFormat?.mainText?.text ?? prediction.text?.text ?? "",
        secondaryText: prediction.structuredFormat?.secondaryText?.text ?? "",
      }));
  }

  const legacyUrl = new URL("https://maps.googleapis.com/maps/api/place/autocomplete/json");
  legacyUrl.searchParams.set("input", query);
  legacyUrl.searchParams.set("components", "country:ca");
  legacyUrl.searchParams.set("types", "address");
  legacyUrl.searchParams.set("location", "49.2339,-124.8055");
  legacyUrl.searchParams.set("radius", "50000");
  legacyUrl.searchParams.set("key", key);

  const legacy = await fetch(legacyUrl, { signal: AbortSignal.timeout(8000) });
  const payload = (await legacy.json()) as {
    status?: string;
    error_message?: string;
    predictions?: {
      place_id?: string;
      description?: string;
      structured_formatting?: { main_text?: string; secondary_text?: string };
    }[];
  };

  if (!legacy.ok || (payload.status && payload.status !== "OK" && payload.status !== "ZERO_RESULTS")) {
    console.error(
      "Places autocomplete (legacy) failed",
      payload.status ?? legacy.status,
      payload.error_message ?? "",
    );
    throw new Error("Address suggestions are unavailable.");
  }

  return (payload.predictions ?? [])
    .filter((prediction) => prediction.place_id)
    .map((prediction) => ({
      placeId: prediction.place_id ?? "",
      description: prediction.description ?? "",
      mainText: prediction.structured_formatting?.main_text ?? prediction.description ?? "",
      secondaryText: prediction.structured_formatting?.secondary_text ?? "",
    }));
}

export async function fetchPlaceDetails(placeId: string) {
  const key = getPlacesApiKey();
  const id = placeId.replace(/^places\//, "");
  const modern = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`,
    {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "formattedAddress,addressComponents",
      },
      signal: AbortSignal.timeout(8000),
    },
  );

  if (modern.ok) {
    const payload = (await modern.json()) as {
      formattedAddress?: string;
      addressComponents?: AddressComponent[];
    };
    return extractPlaceAddress(payload.formattedAddress ?? "", payload.addressComponents ?? []);
  }

  const legacyUrl = new URL("https://maps.googleapis.com/maps/api/place/details/json");
  legacyUrl.searchParams.set("place_id", id);
  legacyUrl.searchParams.set("fields", "formatted_address,address_components");
  legacyUrl.searchParams.set("key", key);

  const legacy = await fetch(legacyUrl, { signal: AbortSignal.timeout(8000) });
  const payload = (await legacy.json()) as {
    status?: string;
    result?: {
      formatted_address?: string;
      address_components?: AddressComponent[];
    };
  };

  if (!legacy.ok || payload.status !== "OK" || !payload.result) {
    throw new Error("That address could not be loaded.");
  }

  return extractPlaceAddress(
    payload.result.formatted_address ?? "",
    payload.result.address_components ?? [],
  );
}
