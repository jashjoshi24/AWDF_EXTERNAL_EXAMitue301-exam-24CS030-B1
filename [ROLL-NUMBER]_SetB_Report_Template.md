# ITUE301 – Set B Practical Examination Report

**Project:** MediSlot – Clinic Appointment Booking System  
**Roll Number:** `[ROLL-NUMBER]`  
**Batch:** `[BATCH]`  
**Repository:** `itue301-exam-[ROLL-NUMBER]-[BATCH]`

---

## 1. Project Introduction

MediSlot is a full-stack Clinic Appointment Booking System built using React.js (Vite), Node.js, Express.js, and MongoDB Atlas (Mongoose). It enables patients to register, inspect specialist availability and consultation fees, book in-person or video consultations with dynamic fee calculation, filter/cancel appointments, and provides doctors with a lazy-loaded control panel to manage availability and consultation statuses.

---

## 2. Architecture and Folder Structure

- **Frontend (`frontend/`):** React SPA with `AuthContext` (`localStorage`-persisted JWT), `ProtectedRoute` role enforcement, `AppointmentCard` presentational component, and `React.lazy` + `Suspense` code splitting for `DoctorPanel`.
- **Backend (`backend/`):** Modular Express REST API (`/api/v1/`) with `requestLogger`, `authGuard`, `authorize`, `validateAppointment`, `notFound`, `errorHandler`, `node-cache` (`doctors:all`, 60s TTL), and `EventEmitter` (`appointment-booked`).
- **Database (`medislot` on MongoDB Atlas):** Three Mongoose collections (`User`, `Doctor`, `Appointment`) with explicit collection names, `{ timestamps: true }`, and compound indexes on `Appointment`.

---

## 3. Frontend Screenshots

### 3.1 Login & Registration Page (`/`)
![Login Page](screenshots/01_login_page.png)

### 3.2 Book Appointment Page (`/book`)
![Book Appointment Page](screenshots/02_book_appointment.png)

### 3.3 My Appointments Page (`/my-appointments`)
![My Appointments Page](screenshots/03_my_appointments.png)

### 3.4 Doctor Control Panel (`/doctor`)
![Doctor Control Panel](screenshots/04_doctor_panel.png)

---

## 4. Appointment Booking API `201` Evidence

`[PLACEHOLDER: Insert Postman screenshot screenshots/05_api_booking_201.png if required]`

**Captured Live Response (`POST /api/v1/appointments` → `201 Created`):**
```json
{
  "success": true,
  "appointment": {
    "_id": "6b17cf1905fc3a081de9aa45",
    "appointmentNo": "MS1796722457539481",
    "patientId": "6b17ca5deb51d99e746534f2",
    "doctorId": {
      "_id": "6b17ca5ceb51d99e746534ed",
      "name": "Dr. Aarav Mehta",
      "specialization": "Cardiologist"
    },
    "date": "2026-12-19T00:00:00.000Z",
    "timeSlot": "11:00",
    "visitType": "in-person",
    "fee": 1200,
    "status": "booked"
  }
}
```

---

## 5. Duplicate Booking `409` Evidence

`[PLACEHOLDER: Insert Postman screenshot screenshots/06_api_duplicate_409.png if required]`

**Captured Live Response (`POST /api/v1/appointments` same doctor/date/slot → `409 Conflict`):**
```json
{
  "success": false,
  "message": "This time slot is already booked for the selected doctor."
}
```

---

## 6. Lazy-Loaded Build Output

`[PLACEHOLDER: Insert terminal screenshot screenshots/07_lazy_build_output.png if required]`

**Measured Vite Production Build Output (`npm run build`):**
```text
dist/index.html                        0.43 kB │ gzip:  0.30 kB
dist/assets/index-Cnnu09c9.css         9.01 kB │ gzip:  2.43 kB
dist/assets/DoctorPanel-DildFT-D.js    4.03 kB │ gzip:  1.53 kB
dist/assets/index-C1QxeNIS.js        181.65 kB │ gzip: 58.65 kB
```

---

## 7. Slow 3G Network Tab Verification

`[PLACEHOLDER: Insert Chrome/Edge DevTools Network tab (Slow 3G) screenshot screenshots/08_slow_3g_network.png]`

**Verified Network Trace (Headless Edge CDP):**
- On `/`, `/book`, and `/my-appointments`: `DoctorPanel-DildFT-D.js` was **not** requested.
- On navigating to `/doctor`: `http://127.0.0.1:4173/assets/DoctorPanel-DildFT-D.js` loaded dynamically on demand while the `Loading doctor tools…` Suspense fallback rendered.

---

## 8. Cache `MISS` / `HIT` Headers Evidence

`[PLACEHOLDER: Insert Postman response headers screenshot screenshots/09_cache_miss_hit_headers.png if required]`

- First `GET /api/v1/doctors` after cache invalidation (`PATCH /api/v1/doctors/:id`): `X-Cache: MISS`
- Subsequent `GET /api/v1/doctors` within 60s TTL: `X-Cache: HIT`

---

## 9. EventEmitter Console Evidence

`[PLACEHOLDER: Insert backend terminal screenshot screenshots/10_eventemitter_console.png if required]`

**Captured Live Backend Console Log (MongoDB Atlas):**
```text
[REMINDER] start [2026-12-08T09:34:17.763Z] Appointment MS1796722457539481 | Dr. Aarav Mehta | 2026-12-19 11:00
[POST] [/api/v1/appointments] [201] [320.46 ms]
[POST] [/api/v1/appointments] [409] [110.11 ms]
[REMINDER] done [2026-12-08T09:34:19.765Z] Simulated SMS reminder dispatched for MS1796722457539481
```
HTTP `201` completed at `09:34:17.763Z` + response log, while `[REMINDER] done` executed asynchronously ~2 seconds later at `09:34:19.765Z`.

---

## 10. MongoDB Database & Collections Evidence

### 10.1 `medislot` Database Overview (`Appointment`, `Doctor`, `User` Collections)
![MongoDB Atlas Collections Overview](screenshots/11_mongodb_collections_overview.jpg)

### 10.2 `Appointment` Collection — Saved Documents & 4 Indexes
![MongoDB Atlas Appointment Collection](screenshots/12_mongodb_appointment_collection.jpg)

### 10.3 `Doctor` Collection — Seeded Specialists & Availability
![MongoDB Atlas Doctor Collection](screenshots/13_mongodb_doctor_collection.jpg)

### 10.4 `User` Collection — Bcrypt Password Hashes & Roles
![MongoDB Atlas User Collection](screenshots/14_mongodb_user_collection.jpg)

**Captured Live Document from MongoDB Atlas (`medislot.Appointment`):**
```json
{
  "_id": "6b17cf1905fc3a081de9aa45",
  "appointmentNo": "MS1796722457539481",
  "patientId": "6b17ca5deb51d99e746534f2",
  "doctorId": "6b17ca5ceb51d99e746534ed",
  "date": "2026-12-19T00:00:00.000Z",
  "timeSlot": "11:00",
  "visitType": "in-person",
  "fee": 1200,
  "status": "booked",
  "createdAt": "2026-12-08T09:34:17.541Z",
  "updatedAt": "2026-12-08T09:34:17.541Z"
}
```

---

## 11. Database Validation Evidence

- **Collections Verified on Atlas:** `User` (2 documents, 2 indexes), `Doctor` (4 documents, 1 index), `Appointment` (3+ documents, 4 indexes)
- **`Appointment` Indexes Verified on Atlas:**
  1. `_id_` (`{ _id: 1 }`)
  2. `appointmentNo_1` (`{ appointmentNo: 1 }`, `unique: true`)
  3. `doctorId_1_date_1_timeSlot_1` (`{ doctorId: 1, date: 1, timeSlot: 1 }`, `unique: true`, `partialFilterExpression: { status: { $in: ["booked", "checked-in", "in-consultation", "completed"] } }`)
  4. `patientId_1_date_-1` (`{ patientId: 1, date: -1 }`)

---

## 12. Performance Analysis

### Lazy-Loading Bundle Comparison

| Build | Main JS Bundle Size |
|---|---|
| Before Lazy Loading | `184.32 kB` (`gzip: 58.92 kB`) |
| After Lazy Loading | `181.65 kB` (`gzip: 58.65 kB`) + `DoctorPanel-DildFT-D.js` (`4.03 kB`) |

### Caching Response Time Comparison (`GET /api/v1/doctors` against MongoDB Atlas)

**Express `requestLogger` Server Timing (Live Atlas):**

| Request | Attempt 1 | Attempt 2 | Attempt 3 | Average |
|---|---:|---:|---:|---:|
| MISS | `59.63 ms` | `79.47 ms` | `48.44 ms` | `62.51 ms` |
| HIT | `0.51 ms` | `0.77 ms` | `1.13 ms` | `0.80 ms` |

**Postman GUI Timing (Fill if capturing Postman screenshot):**

| Request | Attempt 1 | Attempt 2 | Attempt 3 | Average |
|---|---:|---:|---:|---:|
| MISS | [Postman ms] | [Postman ms] | [Postman ms] | [Postman avg] |
| HIT | [Postman ms] | [Postman ms] | [Postman ms] | [Postman avg] |

*Interpretation:* Cache hits eliminate the remote MongoDB Atlas network round-trip and BSON parsing overhead, reducing server processing time from `62.51 ms` to `0.80 ms` (~98.7% faster).

---

## 13. Scaling Analysis

Running three MediSlot instances behind a load balancer causes in-memory `node-cache` to become inconsistent across nodes and prevents an in-process `EventEmitter` from sharing or persisting background reminder jobs across instances. Simultaneous slot booking requests hitting separate instances can also race past an application-level `findOne` check. Replacing `node-cache` with **Redis**, moving reminder events to **Redis Streams**, **RabbitMQ**, or **Kafka**, and enforcing concurrency via **MongoDB atomic transactions** or a **database-enforced unique slot lock** ensures consistent, race-free horizontal scaling in a stateless service design.

---

## 14. Conclusion

MediSlot successfully integrates a responsive React SPA, a secure Express REST API with JWT and RBAC, Mongoose schemas connected to MongoDB Atlas with atomic slot constraints, `node-cache` caching with explicit invalidation, and non-blocking `EventEmitter` background processing.
