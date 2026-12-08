# MediSlot Examination Screenshot Checklist (ITUE301 – Set B)

Save the captured screenshots in this `screenshots/` directory before generating the final `[ROLL-NUMBER]_SetB_Report.pdf`.

- [ ] `01_login_page.png` — Login / Patient Registration page (`http://localhost:5173/`)
- [ ] `02_book_appointment.png` — Book Appointment page showing doctors list and dynamic fee calculation
- [ ] `03_my_appointments.png` — My Appointments page with status badges, `VIDEO` tag, and active filters
- [ ] `04_doctor_panel.png` — Doctor Control Panel showing availability toggles and status progression queue
- [ ] `05_api_booking_201.png` — Postman / Thunder Client showing `POST /api/v1/appointments` returning `201 Created`
- [ ] `06_api_duplicate_409.png` — Postman / Thunder Client showing duplicate slot booking returning `409 Conflict`
- [ ] `07_lazy_build_output.png` — Terminal screenshot of `npm run build` showing separate `DoctorPanel` JS chunk
- [ ] `08_slow_3g_network.png` — Browser DevTools Network tab (Slow 3G throttling) showing `DoctorPanel` chunk loading only when `/doctor` is opened
- [ ] `09_cache_miss_hit_headers.png` — Postman / Thunder Client headers showing `X-Cache: MISS` and `X-Cache: HIT` on `GET /api/v1/doctors`
- [ ] `10_eventemitter_console.png` — Backend terminal showing `[POST] [/api/v1/appointments] [201]` logged before `[REMINDER] done`
- [ ] `11_mongodb_compass_appointment.png` — MongoDB Compass showing `medislot` database (`User`, `Doctor`, `Appointment` collections) and saved appointment document
- [ ] `12_mongodb_indexes.png` — MongoDB Compass / `mongosh` showing `Appointment` indexes (`{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`)

