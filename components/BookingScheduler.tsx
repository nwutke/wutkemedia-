"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BOOKING_CITIES,
  bookingPackages,
  formatCad,
  formatSlotLabel,
  getPackage,
  togglePackageSelection,
  travelFeeForCity,
  type AvailabilityResponse,
  type BookingPackageId,
} from "@/lib/booking";

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const serviceOrder = [
  "photos-only",
  "video-tour",
  "floor-plan-under-2000",
  "floor-plan-over-2000",
] as const;

const shortServiceNames: Record<string, string> = {
  "floor-plan-under-2000": "Floor Plan (≤ 2,000 sqft)",
  "floor-plan-over-2000": "Floor Plan (> 2,000 sqft)",
};

function downloadIcs(ics: string) {
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "wutke-media-shoot.ics";
  link.click();
  URL.revokeObjectURL(url);
}

export function BookingScheduler() {
  const searchParams = useSearchParams();
  const requested = searchParams.get("package");
  const initialPackage = getPackage(requested ?? "")?.id ?? "full-listing";

  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadError, setLoadError] = useState("");
  const [packageIds, setPackageIds] = useState<BookingPackageId[]>([initialPackage]);
  const [city, setCity] = useState<(typeof BOOKING_CITIES)[number]>("Port Alberni");
  const [otherCity, setOtherCity] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [predictions, setPredictions] = useState<
    { placeId: string; description: string; mainText: string; secondaryText: string }[]
  >([]);
  const [activePrediction, setActivePrediction] = useState(-1);
  const [placesReady, setPlacesReady] = useState(false);
  const skipAddressLookup = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    booking: {
      package_name: string;
      booking_date: string;
      start_time: string;
      duration_minutes: number;
      city: string;
      client_email: string;
      property_address: string;
      base_price_cents: number;
      travel_fee_cents: number;
      total_price_cents: number;
      starting_at?: boolean;
      services?: { id: string; name: string; price_cents: number; starting_at: boolean }[];
    };
    ics: string;
    emailSent: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/availability")
      .then(async (response) => {
        const payload = (await response.json()) as AvailabilityResponse & { error?: string };
        if (!response.ok) throw new Error(payload.error || "Availability is unavailable.");
        if (!cancelled) setAvailability(payload);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Availability is unavailable.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedPackages = packageIds
    .map((id) => getPackage(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const basePrice = selectedPackages.reduce((sum, item) => sum + item.priceCents, 0);
  const startingAt = selectedPackages.some((item) => item.startingAt);
  const resolvedCity = city === "Other" ? otherCity : city;
  const travelFee = availability
    ? travelFeeForCity(resolvedCity || "Other", availability.settings)
    : city === "Port Alberni"
      ? 0
      : 7500;
  const total = basePrice + (resolvedCity ? travelFee : 0);

  const selectedDay = availability?.days.find((day) => day.date === date);
  const months = useMemo(() => {
    if (!availability) return [];
    const groups = new Map<string, typeof availability.days>();
    for (const day of availability.days) {
      const key = day.date.slice(0, 7);
      const list = groups.get(key) ?? [];
      list.push(day);
      groups.set(key, list);
    }
    return [...groups.entries()];
  }, [availability]);

  useEffect(() => {
    if (skipAddressLookup.current) {
      skipAddressLookup.current = false;
      return;
    }
    if (!placesReady || address.trim().length < 3) return;

    const handle = window.setTimeout(() => {
      fetch(`/api/places/autocomplete?q=${encodeURIComponent(address.trim())}`)
        .then(async (response) => {
          const payload = (await response.json()) as {
            configured?: boolean;
            predictions?: typeof predictions;
          };
          setPlacesReady(Boolean(payload.configured));
          setPredictions(payload.predictions ?? []);
          setActivePrediction(-1);
        })
        .catch(() => {
          setPredictions([]);
        });
    }, 250);

    return () => window.clearTimeout(handle);
  }, [address, placesReady]);

  useEffect(() => {
    fetch("/api/places/autocomplete?q=")
      .then(async (response) => {
        const payload = (await response.json()) as { configured?: boolean };
        setPlacesReady(Boolean(payload.configured));
      })
      .catch(() => setPlacesReady(false));
  }, []);

  function applyCity(cityName: string) {
    const preset = BOOKING_CITIES.find(
      (item) => item !== "Other" && item.toLowerCase() === cityName.toLowerCase(),
    );
    if (preset) {
      setCity(preset);
      setOtherCity("");
      return;
    }
    if (cityName) {
      setCity("Other");
      setOtherCity(cityName);
    }
  }

  async function choosePrediction(placeId: string) {
    setPredictions([]);
    setActivePrediction(-1);
    try {
      const response = await fetch(
        `/api/places/details?placeId=${encodeURIComponent(placeId)}`,
      );
      const payload = (await response.json()) as {
        streetAddress?: string;
        city?: string;
      };
      if (!response.ok) return;
      if (payload.streetAddress) {
        skipAddressLookup.current = true;
        setAddress(payload.streetAddress);
      }
      if (payload.city) applyCity(payload.city);
    } catch {
      // Leave the typed address in place if details cannot be loaded.
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageIds,
          city,
          otherCity,
          date,
          time,
          name,
          email,
          phone,
          address,
          notes,
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        booking?: NonNullable<typeof confirmation>["booking"];
        ics?: string;
        emailStatus?: { clientSent?: boolean };
      };
      if (!response.ok || !payload.booking || !payload.ics) {
        throw new Error(payload.error || "The booking could not be saved.");
      }
      setConfirmation({
        booking: payload.booking,
        ics: payload.ics,
        emailSent: Boolean(payload.emailStatus?.clientSent),
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The booking could not be saved.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    const fee = confirmation.booking.travel_fee_cents;
    return (
      <section className="book-confirm">
        <p className="kicker">Confirmed</p>
        <h1>Your shoot is booked.</h1>
        <p>
          {confirmation.booking.package_name} on {confirmation.booking.booking_date} at{" "}
          {formatSlotLabel(
            confirmation.booking.start_time,
            confirmation.booking.duration_minutes,
          )}
          .
        </p>
        <dl className="price-summary">
          {(confirmation.booking.services ?? []).map((service) => (
            <div key={service.id}>
              <dt>
                {service.name} — {service.starting_at ? "Starting at " : ""}
                {formatCad(service.price_cents)}
              </dt>
              <dd>
                {service.starting_at ? "Starting at " : ""}
                {formatCad(service.price_cents)}
              </dd>
            </div>
          ))}
          <div>
            <dt>Travel fee — {formatCad(fee)}</dt>
            <dd>{formatCad(fee)}</dd>
          </div>
          <div className="price-total">
            <dt>Total</dt>
            <dd>
              {confirmation.booking.starting_at ? "Starting at " : ""}
              {formatCad(confirmation.booking.total_price_cents)}
            </dd>
          </div>
        </dl>
        <p className="book-note">
          {confirmation.booking.property_address}, {confirmation.booking.city}
        </p>
        {confirmation.emailSent ? (
          <p className="book-note">
            A confirmation email has been sent to {confirmation.booking.client_email}.
          </p>
        ) : null}
        <button className="button" type="button" onClick={() => downloadIcs(confirmation.ics)}>
          Download .ics Calendar Event
        </button>
      </section>
    );
  }

  return (
    <div className="book-layout">
      <form className="book-form" onSubmit={submit}>
        <p className="kicker">Book a shoot</p>
        <h1>Reserve a listing shoot.</h1>
        <p className="book-lede">
          Select one or more services, then choose a city and an open evening. Shoots are held in Pacific Time.
        </p>

        <fieldset>
          <legend>Services</legend>
          <p className="book-note">Select one or more services.</p>
          <div className="service-picker">
            {bookingPackages
              .filter((item) => item.id === "full-listing")
              .map((item) => {
                const selected = packageIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={selected ? "choice choice-feature is-on" : "choice choice-feature"}
                  >
                    <input
                      type="checkbox"
                      name="services"
                      value={item.id}
                      checked={selected}
                      onChange={() =>
                        setPackageIds((current) => togglePackageSelection(current, item.id))
                      }
                    />
                    <span className="choice-name">
                      {item.name}
                      {selected ? <span className="choice-check" aria-hidden="true">✓</span> : null}
                    </span>
                    <span className="choice-detail">Photos, Drone, Floor Plan & Video</span>
                    <span className="choice-price">{formatCad(item.priceCents)}</span>
                  </label>
                );
              })}
            <div className="service-grid">
              {serviceOrder.map((id) => {
                const item = bookingPackages.find((entry) => entry.id === id);
                if (!item) return null;
                const selected = packageIds.includes(item.id);
                return (
                  <label key={item.id} className={selected ? "choice is-on" : "choice"}>
                    <input
                      type="checkbox"
                      name="services"
                      value={item.id}
                      checked={selected}
                      onChange={() =>
                        setPackageIds((current) => togglePackageSelection(current, item.id))
                      }
                    />
                    <span className="choice-name">
                      {shortServiceNames[item.id] ?? item.name}
                      {selected ? <span className="choice-check" aria-hidden="true">✓</span> : null}
                    </span>
                    <span className="choice-price">
                      {item.startingAt ? "From " : ""}
                      {formatCad(item.priceCents)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>City</legend>
          <div className="pill-row">
            {BOOKING_CITIES.map((item) => (
              <button
                key={item}
                type="button"
                className={city === item ? "pill is-on" : "pill"}
                onClick={() => setCity(item)}
              >
                {item}
              </button>
            ))}
          </div>
          {city === "Other" ? (
            <label className="field">
              City name
              <input
                value={otherCity}
                onChange={(event) => setOtherCity(event.target.value)}
                required
              />
            </label>
          ) : null}
        </fieldset>

        <fieldset>
          <legend>Date and time</legend>
          {loadError ? <p className="form-banner">{loadError}</p> : null}
          {!availability && !loadError ? <p>Loading open evenings…</p> : null}
          {months.map(([month, days]) => (
            <div key={month} className="month-block">
              <p className="kicker">
                {new Date(`${month}-01T12:00:00`).toLocaleDateString("en-CA", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <div className="day-grid">
                {days.map((day) => {
                  const open = day.slots.some((slot) => slot.available);
                  return (
                    <button
                      key={day.date}
                      type="button"
                      className={date === day.date ? "day is-on" : "day"}
                      disabled={!open}
                      onClick={() => {
                        setDate(day.date);
                        setTime("");
                      }}
                    >
                      <span>{weekdayLabels[day.weekday]}</span>
                      <strong>{Number(day.date.slice(8))}</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {selectedDay ? (
            <div className="slot-row">
              {selectedDay.slots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  className={time === slot.time ? "pill is-on" : "pill"}
                  disabled={!slot.available}
                  onClick={() => setTime(slot.time)}
                >
                  {formatSlotLabel(slot.time, slot.durationMinutes)}
                </button>
              ))}
            </div>
          ) : null}
        </fieldset>

        <fieldset>
          <legend>Client details</legend>
          <div className="book-fields">
            <label className="field">
              Full name
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="field">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="field">
              Phone
              <input value={phone} onChange={(event) => setPhone(event.target.value)} required />
            </label>
            <label className="field address-field">
              Property address
              <input
                value={address}
                onChange={(event) => {
                  setAddress(event.target.value);
                  if (event.target.value.trim().length < 3) {
                    setPredictions([]);
                    setActivePrediction(-1);
                  }
                }}
                onKeyDown={(event) => {
                  if (!predictions.length) return;
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setActivePrediction((current) =>
                      current + 1 >= predictions.length ? 0 : current + 1,
                    );
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActivePrediction((current) =>
                      current <= 0 ? predictions.length - 1 : current - 1,
                    );
                  } else if (event.key === "Enter" && activePrediction >= 0) {
                    event.preventDefault();
                    void choosePrediction(predictions[activePrediction].placeId);
                  } else if (event.key === "Escape") {
                    setPredictions([]);
                    setActivePrediction(-1);
                  }
                }}
                autoComplete="off"
                role="combobox"
                aria-expanded={predictions.length > 0}
                aria-controls="address-suggestions"
                required
              />
              {predictions.length > 0 ? (
                <ul className="address-suggestions" id="address-suggestions" role="listbox">
                  {predictions.map((prediction, index) => (
                    <li key={prediction.placeId}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={index === activePrediction}
                        className={index === activePrediction ? "is-active" : ""}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => void choosePrediction(prediction.placeId)}
                      >
                        <strong>{prediction.mainText}</strong>
                        {prediction.secondaryText ? <span>{prediction.secondaryText}</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </label>
            <label className="field full">
              Notes <span className="optional">optional</span>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
          </div>
        </fieldset>

        {formError ? <p className="form-banner">{formError}</p> : null}
        <button className="button" type="submit" disabled={submitting || !date || !time || packageIds.length === 0}>
          {submitting ? "Booking…" : "Confirm booking"}
        </button>
      </form>

      <aside className="book-summary">
        <p className="kicker">Price summary</p>
        <h2>{selectedPackages.map((item) => item.name).join(" + ") || "Choose a service"}</h2>
        <p>{resolvedCity || "Choose a city"}</p>
        <p>
          {date && time
            ? `${date} · ${formatSlotLabel(time, selectedDay?.slots.find((slot) => slot.time === time)?.durationMinutes ?? 60)}`
            : "Choose a date and time"}
        </p>
        <dl className="price-summary">
          {selectedPackages.map((item) => (
            <div key={item.id}>
              <dt>
                {item.name} — {item.startingAt ? "Starting at " : ""}
                {formatCad(item.priceCents)}
              </dt>
              <dd>
                {item.startingAt ? "Starting at " : ""}
                {formatCad(item.priceCents)}
              </dd>
            </div>
          ))}
          <div>
            <dt>Travel fee — {resolvedCity ? formatCad(travelFee) : "—"}</dt>
            <dd>{resolvedCity ? formatCad(travelFee) : "—"}</dd>
          </div>
          <div className="price-total">
            <dt>Total</dt>
            <dd>
              {resolvedCity ? (
                <>
                  {startingAt ? "Starting at " : ""}
                  {formatCad(total)}
                </>
              ) : (
                "—"
              )}
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
