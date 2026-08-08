# Pulse — Hospital Management System

A hospital management system with a plain HTML/CSS/JS front end and a real
backend: Node.js + Express + MySQL, JWT login, and role-based access control
(RBAC) enforced on every request — not just hidden in the UI.

## Modules

- **Dashboard** — bed capacity, doctors on duty, today's appointments, critical alerts
- **Patients** — admissions, ward/bed assignment, condition, status
- **Doctors** — specialty, shift, assigned patient count
- **Staff** — nurses, technicians, pharmacists, front desk, etc.
- **Appointments** — scheduling by patient, doctor, date/time
- **Rooms & Beds** — ward capacity and occupancy
- **Lab Reports** — test results and flags
- **Billing** — invoices and payment status
- **Pharmacy** — medicine inventory and reorder thresholds

Every module has search, add, edit, and delete — each gated by what the
signed-in role is actually allowed to do (see **Roles & permissions** below).

## 1. Set up the database

You said you already have MySQL installed standalone (e.g. MySQL Workbench).

1. Open MySQL Workbench and connect to your local server.
2. Open `server/sql/schema.sql` and run it (it creates the `pulse_hms`
   database and all the tables — safe to re-run, it uses `IF NOT EXISTS`).

## 2. Set up the backend

```bash
cd server
cp .env.example .env
```

Edit `.env`:
- `DB_PASSWORD` — your MySQL root (or other user's) password
- `JWT_SECRET` — any long random string. You can generate one with:
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Then:

```bash
npm install
npm run seed     # creates demo login accounts + sample patients/doctors/etc.
npm start        # starts the API on http://localhost:4000
```

You should see `Pulse HMS API running on http://localhost:4000`. Leave this
running — the frontend talks to it.

### Demo accounts (created by `npm run seed`)

| Username     | Password    | Role                    |
|--------------|-------------|-------------------------|
| `admin`      | `admin123`  | Administrator           |
| `dr.malik`   | `doctor123` | Doctor                  |
| `nurse.noor` | `staff123`  | Nurse / Staff           |
| `reception`  | `reception123` | Receptionist         |

Change these passwords (or add real accounts via `POST /api/auth/register`,
admin-only) before using this for anything real.

## 3. Run the frontend

Same as before — open the project folder in VS Code, install the **Live
Server** extension, right-click `index.html` → **Open with Live Server**.
Sign in with one of the demo accounts above, or tap a role chip on the login
screen to auto-fill that role's demo login.

The frontend expects the API at `http://localhost:4000/api` — if you run the
backend somewhere else, change `HMS.API_BASE` at the top of `js/api.js`.

## Roles & permissions

Only **admins** can delete anything, anywhere. Beyond that, defaults are:

| Module        | Admin | Doctor         | Staff (nurse/lab/pharmacy) | Receptionist       |
|---------------|-------|----------------|------------------------------|---------------------|
| Patients      | full  | read + update  | read + update                | create + read + update |
| Doctors       | full  | read           | read                          | read                 |
| Staff         | full  | read           | read                          | read                 |
| Appointments  | full  | read + update  | read + update                 | create + read + update |
| Billing       | full  | read           | read                          | create + read + update |
| Pharmacy      | full  | read           | read + update                 | read                 |
| Rooms & Beds  | full  | read           | read + update                 | read                 |
| Lab Reports   | full  | create + read + update | read + update         | read                 |

Change this by editing `server/config/permissions.js` — it's one object, one
array of `["create","read","update","delete"]` per role per module. The
frontend automatically hides nav links and Add/Edit/Delete buttons a role
doesn't have; the API independently re-checks every request, so the real
enforcement is server-side even if someone tampers with the frontend.

## Project structure

```
hospital-management-system/
├── index.html, dashboard.html, patients.html, ...   Frontend pages
├── css/style.css
├── js/
│   ├── api.js          Session handling + fetch wrapper (HMS.api.*)
│   ├── shell.js         Sidebar/topbar + generic, permission-aware CRUD engine
│   └── dashboard.js      Dashboard stats, pulled live from the API
└── server/
    ├── server.js         Express app entry point
    ├── db.js             MySQL connection pool
    ├── seed.js            Demo accounts + sample data
    ├── config/
    │   ├── modules.js      Maps each API resource → DB table + columns
    │   └── permissions.js   The RBAC matrix (edit this to change access)
    ├── middleware/auth.js  JWT verification
    ├── routes/
    │   ├── auth.routes.js    /api/auth/login, /me, /register
    │   └── modules.routes.js  Generic GET/POST/PUT/DELETE for every module
    └── sql/schema.sql       Table definitions
```

## How it fits together

Each frontend module page (e.g. `patients.html`) calls
`HMS.initModule({ storeKey: "patients", columns, fields, ... })`. That one
function — in `js/shell.js` — fetches the data from the API, renders the
table and search box, and drives the add/edit modal, all generically. To add
a new field to a module, add one entry to its `columns` and `fields` arrays
on both the frontend page **and** `server/config/modules.js`, then add the
matching column to `server/sql/schema.sql`.

On the backend, `server/routes/modules.routes.js` is one generic router that
serves every module (`/api/patients`, `/api/bills`, `/api/rooms`, ...) by
looking up the table and columns from `config/modules.js` and checking the
signed-in user's role against `config/permissions.js` before touching the
database.

## Design notes

The visual language leans on the idea of a vitals monitor: IBM Plex Mono for
IDs, timestamps, and stat numbers, IBM Plex Sans for everything else, a deep
teal "chart ink" palette, and a recurring pulse-trace line used sparingly —
in the logo, the active sidebar indicator, and the dashboard stat-card
baselines.
