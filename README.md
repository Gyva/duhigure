# DUHIGURE MU MIRYANGO - Prototype

Node/Express + sqlite3 prototype for family-level performance contract system.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm run dev   # requires nodemon
# or
npm start
```

3. The server will initialize SQLite DB at `db/duhigure.db` and seed an admin user `admin` / `password`.

## API
- POST /api/families { family_name, village, cell, sector, contact_phone }
- GET /api/families
- GET /api/families/:id
- POST /api/members { family_id, first_name, last_name }
- GET /api/members?family_id=xx
- POST /api/imihigo { family_id, member_id?, title, description?, target_date? }
- POST /api/auth/login { username, password }

## Notes
- This is a prototype for frontend/backed integration. Next steps: implement frontend forms, client-side validation, social feeds embedding, localization and role-based UI.

## Admin UI
- Admin dashboard: visit `/admin.html` to login and manage families/imihigo.
- Default admin credentials (seeded): `admin` / `password`. Change this before any public deployment.

## Testing locally
- Start the server: `node server.js` or `npm run dev` (watch-mode with nodemon).
- API endpoints: use curl or Postman to POST families/members/imihigo to `/api/...` endpoints.
- Admin endpoints are under `/api/admin/*` and require a Bearer token obtained from `/api/auth/login`.

If you want, I can add automated tests (supertest/mocha) for the API in a follow-up step.
