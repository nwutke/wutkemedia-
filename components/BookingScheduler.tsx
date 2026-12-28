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
import { loadGooglePlaces, readPlaceAddress } from "@/lib/google-places";

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
  const addressRef = useRef<HTMLInputElement>(null);
  const [notes, setNotes] = useState("");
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
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
    const input = addressRef.current;
    if (!apiKey || !input) return;

    let cancelled = false;
    loadGooglePlaces(apiKey)
      .then((maps) => {
        if (cancelled) return;
        const center = new maps.LatLng(49.2339, -124.8055);
        const bounds = new maps.Circle({ center, radius: 180000 }).getBounds();
        const autocomplete = new maps.places.Autocomplete(input, {
          bounds,
          componentRestrictions: { country: "ca" },
          fields: ["address_components", "formatted_address"],
          types: ["address"],
        });
        autocomplete.addListener("place_changed", () => {
          const place = readPlaceAddress(autocomplete.getPlace());
          if (place.address) setAddress(place.address);
          if (!place.city) return;
          const preset = BOOKING_CITIES.find(
            (item) =>
              item !== "Other" && item.toLowerCase() === place.city.toLowerCase(),
          );
          if (preset) {
            setCity(preset);
            setOtherCity("");
          } else {
            setCity("Other");
            setOtherCity(place.city);
          }
        });
      })
      .catch(() => {
        // Keep the plain address field if Places cannot load.
      });

    return () => {
      cancelled = true;
    };
  }, []);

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
          <div className="choice-grid">
            {bookingPackages.map((item) => {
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
                    {item.name}
                    {selected ? <span className="choice-check" aria-hidden="true">✓</span> : null}
                  </span>
                  <span className="choice-detail">{item.detail}</span>
                  <span className="choice-price">
                    {item.startingAt ? "Starting at " : ""}
                    {formatCad(item.priceCents)}
                  </span>
                </label>
              );
            })}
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
            <label className="field">
              Property address
              <input
                ref={addressRef}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                autoComplete="street-address"
                required
              />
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
