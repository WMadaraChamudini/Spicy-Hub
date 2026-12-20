# Spicy Hub Website

A responsive, multi-user restaurant and catering website for Spicy Hub.

## Features

- Public menu browsing: Catering, Chinese, Daily Menu and Bites.
- Catering packages A–E based on the supplied Spicy Hub catering menu.
- Sinhala and English item names for the catering menu where supplied.
- Admin-only login for the management dashboard.
- Admin-only menu item creation, editing, deletion, price updates and image uploads.
- Daily menu items can be updated independently.
- Customized catering inquiry form and admin inquiry inbox.
- SQLite database for users, menu items and inquiries.
- Responsive red / cream / gold branding based on the supplied Spicy Hub flyer.

## Requirements

- Node.js 20 or newer (Node.js 22 LTS recommended)
- npm

## Run locally

1. Extract the ZIP.
2. Open a terminal in the extracted `spicy-hub-website` folder.
3. Install dependencies:

   ```bash
   npm run install:all
   ```

4. Create `server/.env` by copying `server/.env.example`.
5. Set a long, unique `SESSION_SECRET`, `ADMIN_EMAIL` and strong `ADMIN_PASSWORD` in `server/.env`.
6. Start the app:

   ```bash
   npm run dev
   ```

7. Open the frontend at `http://localhost:5173`.

The API runs at `http://localhost:4000`.

## Initial admin account

The first server start creates an admin account using `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env`. There are no built-in admin credentials; configure these values before the first start. If the database has already been created, changing the environment password will not change the existing admin password.

## Menu setup notes

The supplied PDF contains five catering packages (A–E). Those items are seeded in the database. The source does not specify prices, so package prices are left blank for the admin to fill in.

The source does not include a full Chinese or daily menu price list. These sections are created with editable starter entries and blank prices. Bites includes the examples mentioned in the brief (devilled fish, chicken, sausages and chickpeas); edit or remove them in the admin dashboard.

## Admin access

Admin sign-in is available at `/admin`; no login link is shown to public visitors. Admin access is assigned only to the seeded admin account, and the server checks the admin role on sign-in and on every protected admin action. Customer registration and login are not available. Do not change a user's role directly from the browser.

## Image uploads

Admins can upload JPG, PNG or WebP images up to 5 MB. Uploaded images are stored in `server/uploads`.

## Production deployment checklist

This project is a working starter application, not a fully managed production hosting setup. Before going live:

- Set a long, unique `SESSION_SECRET`.
- Set a strong admin password.
- Serve the app over HTTPS.
- Use a persistent disk or managed database and persistent object storage for uploads.
- Configure secure cookies and trusted proxy settings for your hosting platform.
- Add backups, monitoring, email notifications and a privacy policy as appropriate.
- Review dependency updates and security settings.

The Express security recommendations include HTTPS/TLS, secure session cookies, input validation, and protection of authentication routes. See https://expressjs.com/advanced/best-practice-security/.
