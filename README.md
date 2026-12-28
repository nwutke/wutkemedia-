# Wutke Media

Production site for Wutke Media, a creative studio on Vancouver Island, BC. Web design, graphic design, photography, video, social media, headshots, and real estate media.

The visual design is a cool monochrome light studio look: pure white, jet black, and architectural gray. Real estate prices, contact details, and portfolio photography stay as specified.

## Scripts

```bash
npm install
npm run dev
npm run build
npm start
npm run lint
```

The app lives at the repository root so Vercel can detect it without a root directory setting.

## Environment variables

Copy `.env.example` to `.env.local` for local development. Do not commit secrets.

| Variable | Required to send mail | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Resend API key. The contact route and booking confirmations call the Resend REST API. No SDK is installed. |
| `CONTACT_TO_EMAIL` | Yes | Inbox that receives enquiries, for example `nicholaswutke@gmail.com`. |
| `CONTACT_FROM_EMAIL` | Yes | Verified sender. Either `hello@yourdomain.com` or `Wutke Media <hello@yourdomain.com>`. |
| `NEXT_PUBLIC_SITE_URL` | No | Public site origin for canonical links, Open Graph, and the sitemap. Example: `https://wutkemedia.com`. On Vercel, the deployment URL is used when this is unset. |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes, for live booking | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes, for live booking | Supabase anon or publishable key. Used by public booking routes and admin sign-in. |
| `ADMIN_EMAIL` | No | Admin sign-in email. Defaults to the studio inbox when unset. |
| `BOOKING_FROM_EMAIL` | No | Sender for booking emails. Defaults to `Wutke Media <onboarding@resend.dev>`. |
| `BOOKING_NOTIFICATION_EMAIL` | No | Inbox that receives new-booking notices. Defaults to `ADMIN_EMAIL`, then the studio inbox. |
| `GOOGLE_PLACES_API_KEY` | No | Server-side Google Places key for booking address suggestions. `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is used only when this is unset. If neither is set, the address field stays a plain text input. |

Booking uses the anon key only. Do not set a service role key. The schema, RLS policies, and RPCs are in `supabase/booking-schema.sql`. If the Supabase variables are missing, `GET /api/availability` falls back to Monday–Friday at 5:30 PM and booking writes stay unavailable.

`/book` is the public scheduler. When `GOOGLE_PLACES_API_KEY` is set, the property address field offers Canadian address suggestions through `/api/places` and fills the city from the selected place. `/admin` is the studio backend for availability, blocked dates, bookings, and the OneCalendar WebCal feed. After a booking is saved, the site emails the client and the studio when `RESEND_API_KEY` is set. If that key is missing, the booking still saves and the server logs a warning.

If `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, or `CONTACT_FROM_EMAIL` is missing or invalid, `POST /api/contact` does not send mail. It returns a message asking the visitor to email or call, and the server logs which variables are missing. Nothing in the repository contains an API key.

The form checks name, email, an optional phone number, a project-type dropdown, and a message. A honeypot field is discarded without sending mail when it is filled in.

## Logo

The real brush logo (black W, orange-red `#FF4422` M) is not available yet. The temporary WM mark is isolated so it can be replaced in one place:

- `public/logo.svg` — the mark used in the header and footer
- `components/Logo.tsx` — the only component that renders it
- `app/icon.svg`, `app/favicon.ico`, and `app/apple-icon.png` — favicons. Update these when the final mark arrives.

## Photography

Gallery and hero photos are the studio photographs in `public/images/`. The fireplace image is the retained ZList portfolio file. Source notes are in `content/image-sources.json`.

## Fonts

Headlines, navigation, body copy, labels, buttons, and pricing use Plus Jakarta Sans, loaded with `next/font/google`. Prices use tabular numbers. The earlier Inter and Syncopate files remain in `fonts/` from the original mockup. See `fonts/NOTICE.txt`.
