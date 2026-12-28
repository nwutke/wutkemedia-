"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BOOKING_CITIES,
  bookingPackages,
  formatCad,
  formatSlotLabel,
  getPackage,
  travelFeeForCity,
  type AvailabilityResponse,
  type BookingPackageId,
} from "@/lib/booking";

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
  const [packageId, setPackageId] = useState<BookingPackageId>(initialPackage);
  const [city, setCity] = useState<(typeof BOOKING_CITIES)[number]>("Port Alberni");
  const [otherCity, setOtherCity] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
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
      property_address: string;
      base_price_cents: number;
      travel_fee_cents: number;
      total_price_cents: number;
    };
    ics: string;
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

  const selectedPackage = getPackage(packageId) ?? bookingPackages[0];
  const resolvedCity = city === "Other" ? otherCity : city;
  const travelFee = availability
    ? travelFeeForCity(resolvedCity || "Other", availability.settings)
    : city === "Port Alberni"
      ? 0
      : 7500;
  const total = selectedPackage.priceCents + (resolvedCity ? travelFee : 0);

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

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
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
      };
      if (!response.ok || !payload.booking || !payload.ics) {
        throw new Error(payload.error || "The booking could not be saved.");
      }
      setConfirmation({ booking: payload.booking, ics: payload.ics });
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
          <div>
            <dt>Base package</dt>
            <dd>{formatCad(confirmation.booking.base_price_cents)}</dd>
          </div>
          <div>
            <dt>
              {fee > 0
                ? `Travel fee (outside ${availability?.settings.home_city ?? "Port Alberni"})`
                : "Travel fee"}
            </dt>
            <dd>{formatCad(fee)}</dd>
          </div>
          <div className="price-total">
            <dt>Total</dt>
            <dd>{formatCad(confirmation.booking.total_price_cents)}</dd>
          </div>
        </dl>
        <p className="book-note">
          {confirmation.booking.property_address}, {confirmation.booking.city}
        </p>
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
          Choose a package, city, and open evening. Shoots are held in Pacific Time.
        </p>

        <fieldset>
          <legend>Package</legend>
          <div className="choice-grid">
            {bookingPackages.map((item) => (
              <label key={item.id} className={packageId === item.id ? "choice is-on" : "choice"}>
                <input
                  type="radio"
                  name="package"
                  value={item.id}
                  checked={packageId === item.id}
                  onChange={() => setPackageId(item.id)}
                />
                <span className="choice-name">{item.name}</span>
                <span className="choice-detail">{item.detail}</span>
                <span className="choice-price">
                  {item.startingAt ? "Starting at " : ""}
                  {formatCad(item.priceCents)}
                </span>
              </label>
            ))}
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
              <input value={address} onChange={(event) => setAddress(event.target.value)} required />
            </label>
            <label className="field full">
              Notes <span className="optional">optional</span>
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
          </div>
        </fieldset>

        {formError ? <p className="form-banner">{formError}</p> : null}
        <button className="button" type="submit" disabled={submitting || !date || !time}>
          {submitting ? "Booking…" : "Confirm booking"}
        </button>
      </form>

      <aside className="book-summary">
        <p className="kicker">Price summary</p>
        <h2>{selectedPackage.name}</h2>
        <p>{resolvedCity || "Choose a city"}</p>
        <p>
          {date && time
            ? `${date} · ${formatSlotLabel(time, selectedDay?.slots.find((slot) => slot.time === time)?.durationMinutes ?? 60)}`
            : "Choose a date and time"}
        </p>
        <dl className="price-summary">
          <div>
            <dt>Base package</dt>
            <dd>
              {selectedPackage.startingAt ? "Starting at " : ""}
              {formatCad(selectedPackage.priceCents)}
            </dd>
          </div>
          <div>
            <dt>
              {travelFee > 0 && resolvedCity
                ? `${formatCad(travelFee)} Travel Fee (outside ${availability?.settings.home_city ?? "Port Alberni"})`
                : "Travel fee"}
            </dt>
            <dd>{resolvedCity ? formatCad(travelFee) : "—"}</dd>
          </div>
          <div className="price-total">
            <dt>Total</dt>
            <dd>{resolvedCity ? formatCad(total) : "—"}</dd>
          </div>
        </dl>
        {resolvedCity ? (
          <p className="book-note">
            Base Package {formatCad(selectedPackage.priceCents)}
            {travelFee > 0
              ? ` + ${formatCad(travelFee)} Travel Fee (outside ${availability?.settings.home_city ?? "Port Alberni"})`
              : " + $0 travel fee"}{" "}
            = Total {formatCad(total)}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
