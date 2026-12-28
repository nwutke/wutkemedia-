import { loadAvailability } from "@/lib/availability";
import {
  BOOKING_CITIES,
  getPackage,
  isEmail,
  travelFeeForCity,
} from "@/lib/booking";
import { buildCalendar } from "@/lib/ics";
import { createAnonClient } from "@/lib/supabase";

type BookingBody = {
  packageId?: string;
  city?: string;
  otherCity?: string;
  date?: string;
  time?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
};

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  const supabase = createAnonClient();
  if (!supabase) {
    return Response.json(
      { error: "Online booking is not configured yet. Email or call to reserve a shoot." },
      { status: 503 },
    );
  }

  let body: BookingBody;
  try {
    body = (await request.json()) as BookingBody;
  } catch {
    return Response.json({ error: "Send the booking as JSON." }, { status: 400 });
  }

  const selectedPackage = getPackage(clean(body.packageId, 40));
  const cityChoice = clean(body.city, 80);
  const otherCity = clean(body.otherCity, 80);
  const city = cityChoice === "Other" ? otherCity : cityChoice;
  const date = clean(body.date, 10);
  const time = clean(body.time, 5);
  const name = clean(body.name, 120);
  const email = clean(body.email, 254);
  const phone = clean(body.phone, 40);
  const address = clean(body.address, 200);
  const notes = clean(body.notes, 1000);

  if (!selectedPackage) {
    return Response.json({ error: "Choose a package." }, { status: 400 });
  }
  if (!BOOKING_CITIES.includes(cityChoice as (typeof BOOKING_CITIES)[number]) || !city) {
    return Response.json({ error: "Choose a city." }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return Response.json({ error: "Choose an available date and time." }, { status: 400 });
  }
  if (!name || !isEmail(email) || !phone || !address) {
    return Response.json(
      { error: "Enter your name, email, phone, and property address." },
      { status: 400 },
    );
  }

  let availability;
  try {
    availability = await loadAvailability();
  } catch {
    return Response.json({ error: "Availability could not be checked." }, { status: 502 });
  }

  const day = availability.days.find((item) => item.date === date);
  const slot = day?.slots.find((item) => item.time === time && item.available);
  if (!slot) {
    return Response.json(
      { error: "That date and time are no longer available." },
      { status: 409 },
    );
  }

  const travelFee = travelFeeForCity(city, availability.settings);
  const total = selectedPackage.priceCents + travelFee;
  const id = crypto.randomUUID();

  const { error } = await supabase.from("bookings").insert({
    id,
    booking_date: date,
    start_time: time,
    duration_minutes: slot.durationMinutes,
    timezone: availability.settings.timezone,
    package_id: selectedPackage.id,
    package_name: selectedPackage.name,
    base_price_cents: selectedPackage.priceCents,
    city,
    travel_fee_cents: travelFee,
    total_price_cents: total,
    client_name: name,
    client_email: email,
    client_phone: phone,
    property_address: address,
    notes: notes || null,
    status: "confirmed",
  });

  if (error?.code === "23505") {
    return Response.json({ error: "That slot was just booked" }, { status: 409 });
  }
  if (error) {
    return Response.json({ error: "The booking could not be saved." }, { status: 502 });
  }

  const booking = {
    id,
    booking_date: date,
    start_time: time,
    duration_minutes: slot.durationMinutes,
    timezone: availability.settings.timezone,
    package_id: selectedPackage.id,
    package_name: selectedPackage.name,
    base_price_cents: selectedPackage.priceCents,
    city,
    travel_fee_cents: travelFee,
    total_price_cents: total,
    client_name: name,
    client_email: email,
    client_phone: phone,
    property_address: address,
    notes: notes || null,
    status: "confirmed",
  };

  return Response.json({
    booking,
    ics: buildCalendar([booking]),
  });
}
