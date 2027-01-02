export type CalendarBooking = {
  id: string;
  booking_date: string;
  start_time: string;
  duration_minutes: number;
  timezone: string;
  package_id?: string;
  package_name: string;
  city: string;
  travel_fee_cents: number;
  total_price_cents: number;
  client_name: string;
  client_email: string;
  client_phone: string;
  property_address: string;
  notes: string | null;
};

function escapeText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function foldLine(line: string) {
  const bytes = Buffer.from(line, "utf8");
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let start = 0;
  while (start < bytes.length) {
    let end = Math.min(start + (start === 0 ? 75 : 74), bytes.length);
    while (end > start && (bytes[end] & 0b1100_0000) === 0b1000_0000) {
      end -= 1;
    }
    const chunk = bytes.subarray(start, end).toString("utf8");
    parts.push(start === 0 ? chunk : ` ${chunk}`);
    start = end;
  }
  return parts.join("\r\n");
}

function stamp(date: string, time: string) {
  return `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
}

function addMinutesToStamp(date: string, time: string, minutes: number) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day, hour, minute + minutes));
  const nextDate = next.toISOString().slice(0, 10);
  const nextTime = `${String(next.getUTCHours()).padStart(2, "0")}:${String(next.getUTCMinutes()).padStart(2, "0")}`;
  return stamp(nextDate, nextTime);
}

function utcStamp(date = new Date()) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function money(cents: number) {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

export function buildCalendar(bookings: CalendarBooking[]) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wutke Media//Shoot Bookings//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Wutke Media Shoots",
    "X-WR-TIMEZONE:America/Vancouver",
    "BEGIN:VTIMEZONE",
    "TZID:America/Vancouver",
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:-0800",
    "TZOFFSETTO:-0700",
    "TZNAME:PDT",
    "DTSTART:19700308T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:-0700",
    "TZOFFSETTO:-0800",
    "TZNAME:PST",
    "DTSTART:19701101T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];

  for (const booking of bookings) {
    const timeZone = booking.timezone || "America/Vancouver";
    const summary = `Wutke Media: ${booking.package_name} — ${booking.property_address} (${booking.city})`;
    const description = [
      `Client: ${booking.client_name}`,
      `Phone: ${booking.client_phone}`,
      `Email: ${booking.client_email}`,
      `Package: ${booking.package_name}`,
      `${booking.package_id?.includes("video-tour") ? "Total starting at" : "Total"}: ${money(booking.total_price_cents)}`,
      booking.travel_fee_cents > 0
        ? `Travel fee: ${money(booking.travel_fee_cents)}`
        : "Travel fee: $0",
      booking.notes ? `Notes: ${booking.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${booking.id}@wutkemedia`,
      `DTSTAMP:${utcStamp()}`,
      `DTSTART;TZID=${timeZone}:${stamp(booking.booking_date, booking.start_time)}`,
      `DTEND;TZID=${timeZone}:${addMinutesToStamp(booking.booking_date, booking.start_time, booking.duration_minutes)}`,
      `SUMMARY:${escapeText(summary)}`,
      `LOCATION:${escapeText(`${booking.property_address}, ${booking.city}`)}`,
      `DESCRIPTION:${escapeText(description)}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
