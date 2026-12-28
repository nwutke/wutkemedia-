type AddressComponent = {
  long_name: string;
  types: string[];
};

type PlaceResult = {
  formatted_address?: string;
  address_components?: AddressComponent[];
};

type PlacesAutocomplete = {
  addListener: (event: string, handler: () => void) => void;
  getPlace: () => PlaceResult;
};

type GoogleMaps = {
  LatLng: new (lat: number, lng: number) => unknown;
  Circle: new (options: { center: unknown; radius: number }) => {
    getBounds: () => unknown;
  };
  places: {
    Autocomplete: new (
      input: HTMLInputElement,
      options: Record<string, unknown>,
    ) => PlacesAutocomplete;
  };
};

declare global {
  interface Window {
    google?: { maps?: GoogleMaps };
  }
}

let loader: Promise<GoogleMaps> | null = null;

export function loadGooglePlaces(apiKey: string) {
  if (window.google?.maps?.places) {
    return Promise.resolve(window.google.maps);
  }
  if (loader) return loader;

  loader = new Promise<GoogleMaps>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-google-places="true"]',
    );
    const script = existing ?? document.createElement("script");

    const finish = () => {
      if (window.google?.maps?.places) resolve(window.google.maps);
      else reject(new Error("Google Places did not load."));
    };

    script.addEventListener("load", finish);
    script.addEventListener("error", () => {
      loader = null;
      reject(new Error("Google Places failed to load."));
    });

    if (!existing) {
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
      script.async = true;
      script.dataset.googlePlaces = "true";
      document.head.appendChild(script);
    } else if (window.google?.maps?.places) {
      finish();
    }
  });

  return loader;
}

export function readPlaceAddress(place: PlaceResult) {
  const components = place.address_components ?? [];
  const part = (type: string) =>
    components.find((component) => component.types.includes(type))?.long_name ?? "";

  const street = [part("street_number"), part("route")].filter(Boolean).join(" ");
  const city =
    part("locality") ||
    part("administrative_area_level_3") ||
    part("sublocality") ||
    part("sublocality_level_1");

  return {
    address: street || place.formatted_address || "",
    city,
  };
}
