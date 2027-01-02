"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useMemo, useState } from "react";
import { formatCad, formatClock } from "@/lib/booking";

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Rule = {
  day_of_week: number;
  enabled: boolean;
  slots: string[];
  duration_minutes: number;
};

type Settings = {
  timezone: string;
  min_notice_hours: number;
  max_days_ahead: number;
  default_duration_minutes: number;
  home_city: string;
  travel_fee_cents: number;
  calendar_token: string;
};

type Blocked = {
  id: string;
  blocked_date: string;
  slot_time: string | null;
  reason: string | null;
};

type Booking = {
  id: string;
  booking_date: string;
  start_time: string;
  package_id: string;
  package_name: string;
  city: string;
  total_price_cents: number;
  travel_fee_cents: number;
  client_name: string;
  client_email: string;
  client_phone: string;
  property_address: string;
  notes: string | null;
  status: string;
};

function browserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export function AdminApp() {
  const supabase = useMemo(() => browserClient(), []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [rules, setRules] = useState<Rule[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [blocked, setBlocked] = useState<Blocked[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [slotDrafts, setSlotDrafts] = useState<Record<number, string>>({});
  const [blockDate, setBlockDate] = useState("");
  const [blockTime, setBlockTime] = useState("");
  const [blockReason, setBlockReason] = useState("");

  async function authed(path: string, init?: RequestInit) {
    const response = await fetch(path, {
      ...init,
      headers: {
        ...(init?.headers ?? {}),
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    const payload = (await response.json()) as { error?: string } & Record<string, unknown>;
    if (!response.ok) throw new Error(payload.error || "Request failed.");
    return payload;
  }

  async function load(accessToken: string) {
    const response = await fetch("/api/admin/overview", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const payload = (await response.json()) as {
      error?: string;
      rules: Rule[];
      settings: Settings;
      blocked: Blocked[];
      bookings: Booking[];
    };
    if (!response.ok) throw new Error(payload.error || "Could not load admin data.");
    setRules(payload.rules);
    setSettings(payload.settings);
    setBlocked(payload.blocked);
    setBookings(payload.bookings);
  }

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const access = data.session?.access_token;
      if (!access) return;
      setToken(access);
      load(access).catch((error: unknown) => {
        setMessage(error instanceof Error ? error.message : "Could not load admin data.");
      });
    });
  }, [supabase]);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setMessage("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      setMessage(error?.message || "Sign-in failed.");
      return;
    }
    setToken(data.session.access_token);
    await load(data.session.access_token);
  }

  async function sendLink(kind: "magic" | "reset") {
    if (!supabase) return;
    setMessage("");
    const redirect = `${window.location.origin}/admin`;
    const result =
      kind === "magic"
        ? await supabase.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: redirect },
          })
        : await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirect });
    setMessage(
      result.error
        ? result.error.message
        : kind === "magic"
          ? "Check your email for the sign-in link."
          : "Check your email for the password reset link.",
    );
  }

  async function signOut(client: SupabaseClient) {
    await client.auth.signOut();
    setToken("");
    setRules([]);
    setSettings(null);
    setBookings([]);
    setBlocked([]);
  }

  if (!supabase) {
    return <p>Admin sign-in is not configured on this deployment.</p>;
  }

  if (!token) {
    return (
      <form className="admin-signin" onSubmit={signIn}>
        <p className="kicker">Studio admin</p>
        <h1>Sign in to manage shoots.</h1>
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
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {message ? <p className="form-note">{message}</p> : null}
        <button className="button" type="submit">
          Sign in
        </button>
        <button className="text-link" type="button" onClick={() => sendLink("magic")}>
          Send magic link
        </button>
        <button className="text-link" type="button" onClick={() => sendLink("reset")}>
          Reset password
        </button>
      </form>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = bookings.filter(
    (booking) => booking.booking_date >= today && booking.status === "confirmed",
  );
  const past = bookings.filter(
    (booking) => booking.booking_date < today || booking.status !== "confirmed",
  );
  const feedUrl =
    typeof window !== "undefined" && settings
      ? `${window.location.origin}/api/calendar/feed.ics?token=${settings.calendar_token}`
      : "";

  return (
    <div className="admin-stack">
      <div className="admin-head">
        <div>
          <p className="kicker">Studio admin</p>
          <h1>Availability and bookings.</h1>
        </div>
        <button className="button" type="button" onClick={() => signOut(supabase)}>
          Sign out
        </button>
      </div>
      {message ? <p className="form-note">{message}</p> : null}

      <section className="admin-card">
        <h2>Weekly availability</h2>
        {rules.map((rule) => (
          <div key={rule.day_of_week} className="admin-day">
            <label className="admin-toggle">
              <input
                type="checkbox"
                checked={rule.enabled}
                onChange={(event) =>
                  setRules((current) =>
                    current.map((item) =>
                      item.day_of_week === rule.day_of_week
                        ? { ...item, enabled: event.target.checked }
                        : item,
                    ),
                  )
                }
              />
              {dayNames[rule.day_of_week]}
            </label>
            <label>
              Minutes
              <input
                type="number"
                min={1}
                max={480}
                value={rule.duration_minutes}
                onChange={(event) =>
                  setRules((current) =>
                    current.map((item) =>
                      item.day_of_week === rule.day_of_week
                        ? { ...item, duration_minutes: Number(event.target.value) }
                        : item,
                    ),
                  )
                }
              />
            </label>
            <div className="pill-row">
              {rule.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className="pill"
                  onClick={() =>
                    setRules((current) =>
                      current.map((item) =>
                        item.day_of_week === rule.day_of_week
                          ? { ...item, slots: item.slots.filter((value) => value !== slot) }
                          : item,
                      ),
                    )
                  }
                >
                  {formatClock(slot)} ×
                </button>
              ))}
            </div>
            <div className="admin-inline">
              <input
                placeholder="17:30"
                value={slotDrafts[rule.day_of_week] ?? ""}
                onChange={(event) =>
                  setSlotDrafts((current) => ({
                    ...current,
                    [rule.day_of_week]: event.target.value,
                  }))
                }
              />
              <button
                className="button"
                type="button"
                onClick={() => {
                  const slot = (slotDrafts[rule.day_of_week] ?? "").trim();
                  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot)) return;
                  setRules((current) =>
                    current.map((item) =>
                      item.day_of_week === rule.day_of_week && !item.slots.includes(slot)
                        ? { ...item, slots: [...item.slots, slot].sort() }
                        : item,
                    ),
                  );
                  setSlotDrafts((current) => ({ ...current, [rule.day_of_week]: "" }));
                }}
              >
                Add slot
              </button>
            </div>
          </div>
        ))}
        <button
          className="button"
          type="button"
          onClick={() =>
            authed("/api/admin/availability", {
              method: "PUT",
              body: JSON.stringify({ rules }),
            })
              .then(() => setMessage("Availability saved."))
              .catch((error: unknown) =>
                setMessage(error instanceof Error ? error.message : "Save failed."),
              )
          }
        >
          Save availability
        </button>
      </section>

      {settings ? (
        <section className="admin-card">
          <h2>Booking settings</h2>
          <div className="book-fields">
            <label className="field">
              Minimum notice (hours)
              <input
                type="number"
                value={settings.min_notice_hours}
                onChange={(event) =>
                  setSettings({ ...settings, min_notice_hours: Number(event.target.value) })
                }
              />
            </label>
            <label className="field">
              Maximum days ahead
              <input
                type="number"
                value={settings.max_days_ahead}
                onChange={(event) =>
                  setSettings({ ...settings, max_days_ahead: Number(event.target.value) })
                }
              />
            </label>
            <label className="field">
              Travel fee outside {settings.home_city} ($)
              <input
                type="number"
                value={settings.travel_fee_cents / 100}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    travel_fee_cents: Math.round(Number(event.target.value) * 100),
                  })
                }
              />
            </label>
            <label className="field">
              Default duration (minutes)
              <input
                type="number"
                value={settings.default_duration_minutes}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    default_duration_minutes: Number(event.target.value),
                  })
                }
              />
            </label>
          </div>
          <button
            className="button"
            type="button"
            onClick={() =>
              authed("/api/admin/settings", {
                method: "PUT",
                body: JSON.stringify(settings),
              })
                .then(() => setMessage("Settings saved."))
                .catch((error: unknown) =>
                  setMessage(error instanceof Error ? error.message : "Save failed."),
                )
            }
          >
            Save settings
          </button>
        </section>
      ) : null}

      <section className="admin-card">
        <h2>Blocked dates</h2>
        <div className="admin-inline">
          <input type="date" value={blockDate} onChange={(event) => setBlockDate(event.target.value)} />
          <input
            placeholder="Optional time, 17:30"
            value={blockTime}
            onChange={(event) => setBlockTime(event.target.value)}
          />
          <input
            placeholder="Reason"
            value={blockReason}
            onChange={(event) => setBlockReason(event.target.value)}
          />
          <button
            className="button"
            type="button"
            onClick={() =>
              authed("/api/admin/blocked-dates", {
                method: "POST",
                body: JSON.stringify({
                  blocked_date: blockDate,
                  slot_time: blockTime || null,
                  reason: blockReason,
                }),
              })
                .then(() => load(token))
                .catch((error: unknown) =>
                  setMessage(error instanceof Error ? error.message : "Could not block that date."),
                )
            }
          >
            Add block
          </button>
        </div>
        <ul className="admin-list">
          {blocked.map((item) => (
            <li key={item.id}>
              <span>
                {item.blocked_date}
                {item.slot_time ? ` · ${item.slot_time}` : " · full day"}
                {item.reason ? ` · ${item.reason}` : ""}
              </span>
              <button
                className="text-link"
                type="button"
                onClick={() =>
                  authed(`/api/admin/blocked-dates?id=${item.id}`, { method: "DELETE" })
                    .then(() => load(token))
                    .catch((error: unknown) =>
                      setMessage(error instanceof Error ? error.message : "Could not remove block."),
                    )
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="admin-card">
        <h2>Upcoming bookings</h2>
        <BookingList
          bookings={upcoming}
          onStatus={(id, status) =>
            authed("/api/admin/bookings", {
              method: "PATCH",
              body: JSON.stringify({ id, status }),
            })
              .then(() => load(token))
              .catch((error: unknown) =>
                setMessage(error instanceof Error ? error.message : "Update failed."),
              )
          }
        />
        <h2>Past and closed bookings</h2>
        <BookingList
          bookings={past}
          onStatus={(id, status) =>
            authed("/api/admin/bookings", {
              method: "PATCH",
              body: JSON.stringify({ id, status }),
            })
              .then(() => load(token))
              .catch((error: unknown) =>
                setMessage(error instanceof Error ? error.message : "Update failed."),
              )
          }
        />
      </section>

      {settings ? (
        <section className="admin-card">
          <h2>OneCalendar sync</h2>
          <p>Open OneCalendar → Add Account → WebCal / iCal URL → paste link.</p>
          <code className="feed-url">{feedUrl}</code>
          <div className="admin-inline">
            <button
              className="button"
              type="button"
              onClick={() => navigator.clipboard.writeText(feedUrl).then(() => setMessage("Sync URL copied."))}
            >
              Copy sync URL
            </button>
            <button
              className="button"
              type="button"
              onClick={() =>
                authed("/api/admin/calendar", { method: "POST" })
                  .then((payload) => {
                    const next = String(payload.calendar_token ?? "");
                    setSettings({ ...settings, calendar_token: next });
                    setMessage("Calendar link rotated.");
                  })
                  .catch((error: unknown) =>
                    setMessage(error instanceof Error ? error.message : "Could not rotate the link."),
                  )
              }
            >
              Rotate link
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function BookingList({
  bookings,
  onStatus,
}: {
  bookings: Booking[];
  onStatus: (id: string, status: "completed" | "cancelled") => void;
}) {
  if (bookings.length === 0) return <p>None.</p>;
  return (
    <ul className="admin-list">
      {bookings.map((booking) => (
        <li key={booking.id}>
          <div>
            <strong>
              {booking.booking_date} · {booking.start_time}
            </strong>
            <p>
              {booking.package_name} · {booking.property_address}, {booking.city}
            </p>
            <p>
              {booking.client_name} · {booking.client_phone} · {booking.client_email}
            </p>
            <p>
              {booking.package_id?.includes("video-tour") ? "Starting at " : ""}
              {formatCad(booking.total_price_cents)}
              {booking.travel_fee_cents > 0
                ? ` · includes ${formatCad(booking.travel_fee_cents)} travel fee`
                : ""}{" "}
              · {booking.status}
            </p>
          </div>
          {booking.status === "confirmed" ? (
            <div className="admin-inline">
              <button className="button" type="button" onClick={() => onStatus(booking.id, "completed")}>
                Mark completed
              </button>
              <button className="text-link" type="button" onClick={() => onStatus(booking.id, "cancelled")}>
                Cancel
              </button>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
