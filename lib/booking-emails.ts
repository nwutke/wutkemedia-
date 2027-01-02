import {
  formatCad,
  formatClock,
  getPackage,
  zonedLocalToUtc,
} from "@/lib/booking";
import { getSiteUrl } from "@/lib/site-url";

export type BookingEmailRecord = {
  booking_date: string;
  start_time: string;
  duration_minutes: number;
  timezone: string;
  package_id: string;
  package_name: string;
  base_price_cents: number;
  city: string;
  travel_fee_cents: number;
  total_price_cents: number;
  client_name: string;
  client_email: string;
  client_phone: string;
  property_address: string;
  notes: string | null;
};

export type BookingEmailStatus = {
  clientSent: boolean;
  adminSent: boolean;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function adminEmail() {
  return (
    process.env.BOOKING_NOTIFICATION_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    "nicholaswutke@gmail.com"
  );
}

function fromEmail() {
  return process.env.BOOKING_FROM_EMAIL?.trim() || "Wutke Media <onboarding@resend.dev>";
}

function formatBookingDate(date: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(zonedLocalToUtc(date, "12:00", timeZone));
}

function serviceLines(booking: BookingEmailRecord) {
  return booking.package_id
    .split(",")
    .map((id) => getPackage(id.trim()))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      name: item.name,
      price: `${item.startingAt ? "Starting at " : ""}${formatCad(item.priceCents)}`,
    }));
}

function startingAt(booking: BookingEmailRecord) {
  return booking.package_id.split(",").some((id) => getPackage(id.trim())?.startingAt);
}

function detailRows(booking: BookingEmailRecord) {
  const services = serviceLines(booking);
  const rows: [string, string][] = [
    ["Services", booking.package_name],
    ...services.map((service): [string, string] => [service.name, service.price]),
    [
      "Date and time",
      `${formatBookingDate(booking.booking_date, booking.timezone)} at ${formatClock(booking.start_time)} Pacific Time`,
    ],
    [
      "Duration",
      booking.duration_minutes === 60
        ? "1-hour shoot"
        : `${booking.duration_minutes}-minute shoot`,
    ],
    ["Property", `${booking.property_address}, ${booking.city}`],
    [
      "Travel fee",
      booking.travel_fee_cents > 0
        ? `${formatCad(booking.travel_fee_cents)} (outside Port Alberni)`
        : "$0",
    ],
    [
      "Total",
      `${startingAt(booking) ? "Starting at " : ""}${formatCad(booking.total_price_cents)}`,
    ],
  ];
  if (booking.notes) rows.push(["Notes", booking.notes]);
  return rows;
}

function textBody(title: string, rows: (readonly [string, string])[], extra: string[]) {
  return [title, "", ...rows.map(([label, value]) => `${label}: ${value}`), "", ...extra].join(
    "\n",
  );
}

function htmlBody(title: string, intro: string, rows: (readonly [string, string])[], extraHtml: string) {
  const items = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #E4E7EC;color:#5C626E;width:38%;">${escapeHtml(label)}</td><td style="padding:10px 0;border-bottom:1px solid #E4E7EC;color:#0B0C0E;font-weight:600;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;background:#FFFFFF;color:#0B0C0E;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:640px;margin:0 auto;padding:32px 24px;">
      <p style="margin:0 0 8px;color:#5C626E;font-size:13px;letter-spacing:0.02em;">Wutke Media</p>
      <h1 style="margin:0 0 16px;font-size:28px;line-height:1.15;">${escapeHtml(title)}</h1>
      <p style="margin:0 0 24px;color:#5C626E;line-height:1.6;">${intro}</p>
      <table style="width:100%;border-collapse:collapse;">${items}</table>
      ${extraHtml}
    </div>
  </body>
</html>`;
}

async function sendEmail(payload: Record<string, unknown>) {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend rejected the booking email (${response.status}): ${detail.slice(0, 300)}`);
  }
}

export async function sendBookingEmails(
  booking: BookingEmailRecord,
  ics: string,
): Promise<BookingEmailStatus> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (!apiKey) {
    console.warn("Booking emails skipped because RESEND_API_KEY is not set.");
    return { clientSent: false, adminSent: false };
  }

  const owner = adminEmail();
  const formattedDate = formatBookingDate(booking.booking_date, booking.timezone);
  const formattedTime = formatClock(booking.start_time);
  const rows = detailRows(booking);
  const attachment = {
    filename: "wutke-media-shoot.ics",
    content: Buffer.from(ics, "utf8").toString("base64"),
  };
  const adminUrl = `${getSiteUrl()}/admin`;

  const clientPayload = {
    from: fromEmail(),
    to: [booking.client_email],
    reply_to: owner,
    subject: `Booking Confirmed — Wutke Media (${formattedDate} at ${formattedTime})`,
    text: textBody("Your Wutke Media shoot is confirmed.", rows, [
      "A calendar file is attached so you can add the shoot in one step.",
    ]),
    html: htmlBody(
      "Your shoot is confirmed.",
      "Wutke Media has reserved this listing shoot. The details are below, and a calendar file is attached.",
      rows,
      `<p style="margin:24px 0 0;color:#5C626E;">Questions? Reply to this email and the studio will follow up.</p>`,
    ),
    attachments: [attachment],
  };

  const adminRows: (readonly [string, string])[] = [
    ["Client", booking.client_name],
    ["Email", booking.client_email],
    ["Phone", booking.client_phone],
    ...rows,
  ];
  const adminPayload = {
    from: fromEmail(),
    to: [owner],
    reply_to: booking.client_email,
    subject: `New Shoot Booked — ${booking.package_name} (${formattedDate} at ${formattedTime}, ${booking.city})`,
    text: textBody("A new Wutke Media shoot was booked.", adminRows, [
      `Admin: ${adminUrl}`,
      "A calendar file is attached.",
    ]),
    html: htmlBody(
      "A new shoot was booked.",
      `Client: ${escapeHtml(booking.client_name)}<br/>Email: <a href="mailto:${escapeHtml(booking.client_email)}" style="color:#0B0C0E;">${escapeHtml(booking.client_email)}</a><br/>Phone: <a href="tel:${escapeHtml(booking.client_phone)}" style="color:#0B0C0E;">${escapeHtml(booking.client_phone)}</a>`,
      rows,
      `<p style="margin:24px 0 0;"><a href="${escapeHtml(adminUrl)}" style="color:#0B0C0E;">Open the admin bookings</a></p>`,
    ),
    attachments: [attachment],
  };

  const [clientResult, adminResult] = await Promise.allSettled([
    sendEmail(clientPayload),
    sendEmail(adminPayload),
  ]);

  if (clientResult.status === "rejected") {
    console.error(
      "Client booking email failed",
      clientResult.reason instanceof Error ? clientResult.reason.message : "unknown error",
    );
  }
  if (adminResult.status === "rejected") {
    console.error(
      "Owner booking email failed",
      adminResult.reason instanceof Error ? adminResult.reason.message : "unknown error",
    );
  }

  return {
    clientSent: clientResult.status === "fulfilled",
    adminSent: adminResult.status === "fulfilled",
  };
}
