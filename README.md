# MediSlot – Clinic Appointment Booking System

**Examination:** ITUE301 – Set B (Open-Book Practical Examination)  
**Target GitHub Repository Name:** `itue301-exam-[ROLL-NUMBER]-[BATCH]`

MediSlot is a full-stack clinic appointment booking and consultation queue management system built with React, Vite, Express.js, and MongoDB (Mongoose). Patients can register, browse available doctors with dynamic fee calculation, book in-person or video consultations, filter their appointments, and cancel booked slots. Doctors have a lazy-loaded control panel to toggle availability and advance patient consultation statuses.

---

## Technology Stack

**Frontend:**
- React.js (`react`, `react-dom`)
- Vite (`vite`, `@vitejs/plugin-react`)
- React Router DOM (`react-router-dom`)
- Context API (`AuthContext`)
- JavaScript & CSS (`index.css`)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose (`User`, `Doctor`, `Appointment` collections)
- `bcryptjs` (password hashing)
- `jsonwebtoken` (1-hour JWT authentication)
- `node-cache` (60-second in-memory caching for `GET /api/v1/doctors`)
- Node.js `EventEmitter` (asynchronous simulated reminder dispatch)
- `dotenv` & `cors`

---

## Project Folder Structure

```text
AWDF_EXAM/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/
│   └── SCREENSHOT_CHECKLIST.md
├── [ROLL-NUMBER]_SetB_Report_Template.md
├── .gitignore
└── README.md
```

---

## Features

- **JWT Authentication & RBAC:** Patient self-registration (forced `patient` role, bcrypt hashing, zero password leakage), 1-hour JWT login, `authGuard`, and role-based `authorize('doctor')` checks.
- **Appointment Booking & Server-Side Fee Calculation:** Validates ObjectId, non-past dates, 8 allowed morning slots (`09:00`–`12:30`), and doctor availability. Calculates fees on the backend (`in-person` = 100%, `video` = 80% rounded to nearest rupee), ignores client-sent fees, and prevents double-booking of active slots using both `findOne` checks and a partial unique MongoDB index.
- **Client-Side Filtering & In-Place Cancellation:** Patients can filter appointments simultaneously by `Status` and `Visit Type` without extra API calls, and cancel `booked` slots with in-place React state updates.
- **Lazy-Loaded Doctor Panel:** Loaded via `React.lazy` and `Suspense` (`Loading doctor tools…`) into its own Vite chunk (`DoctorPanel-*.js`), allowing doctors to toggle availability and advance status (`booked` → `checked-in` → `in-consultation` → `completed`).
- **In-Memory Caching (`node-cache`):** Caches `GET /api/v1/doctors` under key `doctors:all` (TTL 60s) with `X-Cache: MISS/HIT` headers and invalidates automatically on `PATCH /api/v1/doctors/:id`.
- **Non-Blocking Event-Driven Reminders:** Uses a shared `EventEmitter` (`appointment-booked`) to log `[REMINDER] start`, simulate a 2-second SMS delay asynchronously, and log `[REMINDER] done` after returning HTTP `201`.

---

## Prerequisites

- Node.js v18+ (tested with `v24.18.0`)
- npm (`11.16.0`)
- MongoDB Server (`mongod` 8.2+) and MongoDB Compass / `mongosh`

---

## MongoDB Configuration

Ensure MongoDB is running locally on `127.0.0.1:27017` (or set `MONGO_URI` in `backend/.env` to your MongoDB connection string):

```powershell
# Example if starting local mongod manually (adjust dbpath if needed):
& "D:\MongoDB\Server\8.2\bin\mongod.exe" --dbpath "D:\MongoDB\Server\8.2\data" --port 27017 --bind_ip 127.0.0.1
```

Database name: `medislot` with exact collections `User`, `Doctor`, and `Appointment`.

---

## Environment Variables

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:

**`backend/.env.example`**
```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_strong_secret_key
PORT=5000

# Optional development seed credentials (local exam demo only)
SEED_DOCTOR_EMAIL=doctor@medislot.local
SEED_DOCTOR_PASSWORD=DoctorDemoPass123!
SEED_PATIENT_EMAIL=patient@medislot.local
SEED_PATIENT_PASSWORD=PatientDemoPass123!
```

**`frontend/.env.example`**
```env
VITE_API_URL=http://localhost:5000
```

---

## Backend Installation and Execution

```bash
cd backend
npm install
npm run seed
node server.js
# or: npm start
```

## Frontend Installation and Execution

```bash
cd frontend
npm install
npm run dev
# Production build:
npm run build
```

---

## Seed Instructions & Demo Credentials

Run the idempotent seed script from `backend/`:

```bash
cd backend
npm run seed
```

This inserts 4 doctors (Cardiologist, Dermatologist, General Physician with `isAvailable: false`, and a second Cardiologist) without duplicating records on repeated runs, and creates configurable local demo accounts from `backend/.env`:

- **Demo Doctor Login:** `doctor@medislot.local` / `DoctorDemoPass123!` (set via `SEED_DOCTOR_EMAIL` / `SEED_DOCTOR_PASSWORD`)
- **Demo Patient Login:** `patient@medislot.local` / `PatientDemoPass123!` (set via `SEED_PATIENT_EMAIL` / `SEED_PATIENT_PASSWORD`)

> Note: Public registration (`POST /api/v1/auth/register`) always enforces `role: "patient"` and ignores any client-supplied role.

---

## API Endpoints (`/api/v1/`)

| # | Method & Path | Access | Description |
|---|---|---|---|
| 1 | `POST /api/v1/auth/register` | Public | Register a patient (hashes password, forces `role: "patient"`) |
| 2 | `POST /api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT (`{ id, role }`) |
| 3 | `GET /api/v1/doctors` | Public | List doctors (60s `node-cache`, `X-Cache: MISS` / `HIT`) |
| 4 | `PATCH /api/v1/doctors/:id` | Doctor (`authGuard`, `authorize('doctor')`) | Toggle/update availability and invalidate `doctors:all` cache |
| 5 | `POST /api/v1/appointments` | Authenticated (`authGuard`) | Validate, compute fee, book slot, emit `appointment-booked` |
| 6 | `GET /api/v1/appointments/my` | Authenticated (`authGuard`) | Fetch logged-in user's appointments sorted newest first |
| 7 | `PATCH /api/v1/appointments/:id/cancel` | Owner (`authGuard`) | Cancel own `booked` appointment (`403` non-owner, `400` non-booked) |
| 8 | `PATCH /api/v1/appointments/:id/status` | Doctor (`authGuard`, `authorize('doctor')`) | Advance status (`booked` → `checked-in` → `in-consultation` → `completed`) |

*(An internal `GET /api/v1/appointments` route guarded by `authorize('doctor')` is also provided so `DoctorPanel` displays live clinic appointments from MongoDB.)*

---

## Richardson Maturity Model

**Level:** **Level 2 (HTTP Verbs & Status Codes)**  
MediSlot exposes resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments/:id/cancel`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`), and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON payloads without HATEOAS hypermedia navigation links.

---

## Performance Measurements

### 1. Frontend Lazy-Loading Bundle Measurement (`npm run build`)

| Build | Main JS Bundle Size |
|---|---|
| Before Lazy Loading | `184.32 kB` (`gzip: 58.92 kB`, `dist/assets/index-BhK6h-oc.js`) |
| After Lazy Loading | `181.65 kB` (`gzip: 58.65 kB`, `dist/assets/index-C1QxeNIS.js`) |

- **Separate `DoctorPanel` Chunk:** `dist/assets/DoctorPanel-DildFT-D.js` (`4.03 kB` | `gzip: 1.53 kB`)
- **How to Inspect:**
  1. Run `npm run build` in `frontend/` and inspect the Vite chunk output table in `frontend/dist/assets/`.
  2. Open Chrome/Edge DevTools → **Network** tab → filter by **JS** → set throttling to **Slow 3G**.
  3. Open `/` and `/book` and verify `DoctorPanel-*.js` is **not** downloaded.
  4. Log in as a doctor and navigate to `/doctor` — verify `DoctorPanel-*.js` is fetched on demand while the `Loading doctor tools…` Suspense fallback displays briefly.

### 2. Caching `MISS` / `HIT` Measurements (`GET /api/v1/doctors`)

**Postman Measurement Table (Execute in Postman during lab verification):**

| Request | Attempt 1 | Attempt 2 | Attempt 3 | Average |
|---|---:|---:|---:|---:|
| MISS | [Postman ms] | [Postman ms] | [Postman ms] | [Postman avg ms] |
| HIT | [Postman ms] | [Postman ms] | [Postman ms] | [Postman avg ms] |

**Procedure to record Postman times:**
1. Start backend (`node server.js`), send `GET http://localhost:5000/api/v1/doctors` → record `X-Cache: MISS` (Attempt 1).
2. Send `GET` 3 more times → record `X-Cache: HIT` (Attempts 1–3).
3. Invalidate cache using `PATCH /api/v1/doctors/:id` (with doctor JWT), then send `GET` → record `X-Cache: MISS` (Attempt 2); repeat once more for `X-Cache: MISS` (Attempt 3).

**Measured Express Server-Side `requestLogger` Benchmark (Live MongoDB Atlas Run):**
- `MISS` (`[GET] [/api/v1/doctors] [200]`): `59.63 ms`, `79.47 ms`, `48.44 ms` → **Average: `62.51 ms`**
- `HIT` (`[GET] [/api/v1/doctors] [200]`): `0.51 ms`, `0.77 ms`, `1.13 ms` → **Average: `0.80 ms`**
- **Interpretation:** Cache hits skip the remote MongoDB Atlas round-trip and BSON deserialization, reducing server-side response time from `62.51 ms` to `0.80 ms` (~98.7% reduction).

---

## EventEmitter Asynchronous Reminder Flow

When `POST /api/v1/appointments` saves a booking, it synchronously returns `HTTP 201` and emits `appointment-booked` on the shared `AppointmentEventEmitter` instance. The listener registered once at startup logs `[REMINDER] start`, schedules a non-blocking 2-second `setTimeout` to simulate SMS dispatch, and logs `[REMINDER] done` after the API response log (`[POST] [/api/v1/appointments] [201]`) has already completed.

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With three stateless Express instances behind a load balancer, in-process `node-cache` becomes inconsistent because invalidating `doctors:all` on one instance leaves stale data cached on the other two, and an in-process `EventEmitter` cannot share or persist reminder jobs across separate Node processes. Additionally, two concurrent booking requests hitting different instances can both pass a `findOne` slot check before either writes to MongoDB. To scale horizontally, replace `node-cache` with a shared **Redis** cache, offload reminder events to a distributed message broker/queue (**Redis Streams**, **RabbitMQ**, or **Kafka**), and enforce slot uniqueness at the database layer via **MongoDB atomic transactions** or a **partial unique index / booking-lock strategy** on `{ doctorId, date, timeSlot }`. Stateless JWT verification ensures any instance can authenticate requests seamlessly without sticky sessions.

---

## Testing Instructions

1. Start MongoDB, seed the database (`npm run seed`), and start the backend (`node server.js`).
2. Start the frontend (`npm run dev` in `frontend/`).
3. Verify all 8 endpoints in Postman / Thunder Client (registration role enforcement, login JWT, `X-Cache` MISS/HIT & invalidation, 201 booking, 409 duplicate booking, 403 non-owner cancel, status progression, 400 validation).
4. Verify in Browser DevTools (`Network` → `Slow 3G`) that `DoctorPanel-*.js` only loads on `/doctor`.
5. Inspect `medislot` collections (`User`, `Doctor`, `Appointment`) and `Appointment` indexes in MongoDB Compass.
