# MasjidConnect Website

Luxury refined Islamic-inspired website using an emerald and sage palette.

## Run the website
1. Extract the ZIP.
2. Open the `MasjidConnect_Website` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. If using a local server, run it from this folder (not from its parent).

## Pages
- `index.html` — Home
- `pages/prayer-times.html`
- `pages/jummah.html`
- `pages/ramadan.html`
- `pages/announcements.html`
- `pages/events.html`
- `pages/community.html`
- `pages/donations.html`
- `pages/about.html`
- `pages/contact.html`
- `pages/admin.html`

## Prayer-time configuration
The demo calculates estimated prayer starting times for Rawalpindi, Pakistan using:
- Coordinates: 33.5651 N, 73.0169 E
- Time zone: Asia/Karachi (UTC+5)
- Fajr and Isha: 18 degree angles (Karachi method approximation)
- Asr: Hanafi shadow factor 2

**Important:** These calculations are estimates, not an official timetable. Local mosque timetables may apply adjustments. Jamaat/Iqamah times are mosque-specific and are deliberately not invented. Confirm all timings with the mosque before use.

## Demo limitations
- Contact form is front-end only; no messages are sent.
- Admin page is a prototype; no authentication or database is configured.
- Announcements and events are sample content.
- External fonts and photography require an internet connection.
- Replace sample contact details and notices with approved mosque information.

## Suggested next steps
Connect a secure backend/database, add admin authentication, store verified prayer schedules and congregation times, and test accessibility on mobile and desktop.
