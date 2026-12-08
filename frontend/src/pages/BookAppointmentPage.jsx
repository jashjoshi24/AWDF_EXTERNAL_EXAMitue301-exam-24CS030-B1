import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createAppointment, fetchDoctors } from '../services/api';

const ALLOWED_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);

  useEffect(() => {
    let active = true;
    setDoctorsLoading(true);
    setDoctorsError('');

    fetchDoctors()
      .then((res) => {
        if (!active) return;
        const list = res.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setDoctorsError(err.message || 'Unable to load doctors.');
      })
      .finally(() => {
        if (active) setDoctorsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee dynamically during render (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setConfirmedAppointment(null);
    setSubmitting(true);

    try {
      const res = await createAppointment(
        { doctorId, date, timeSlot, visitType },
        token
      );
      setConfirmedAppointment(res.appointment);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book an Appointment</h1>
        <p>Select a specialist, date, time slot, and consultation format.</p>
      </div>

      <div className="booking-layout">
        <div className="card">
          <h2 className="card-title">Available Doctors</h2>
          {doctorsLoading ? (
            <div className="loading-banner">Loading available doctors…</div>
          ) : doctorsError ? (
            <div className="alert alert-error">{doctorsError}</div>
          ) : (
            <div className="doctor-list">
              {doctors.map((doc) => (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() => setDoctorId(doc._id)}
                  className={`doctor-item ${doctorId === doc._id ? 'selected' : ''} ${
                    !doc.isAvailable ? 'unavailable' : ''
                  }`}
                >
                  <div>
                    <div className="doctor-name">{doc.name}</div>
                    <div className="doctor-spec">{doc.specialization}</div>
                  </div>
                  <div className="doctor-meta">
                    <span className="doctor-fee">Rs. {doc.consultationFee}</span>
                    <span className={`availability-pill ${doc.isAvailable ? 'open' : 'closed'}`}>
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="card-title">Appointment Details</h2>

          {confirmedAppointment && (
            <div className="alert alert-success" role="status">
              <strong>Appointment Confirmed!</strong> Booking Reference:{' '}
              <span className="mono">{confirmedAppointment.appointmentNo}</span> (Fee: Rs.{' '}
              {confirmedAppointment.fee})
            </div>
          )}

          {submitError && (
            <div className="alert alert-error" role="alert">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label htmlFor="book-doctor">Doctor</label>
              <select
                id="book-doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
                disabled={doctorsLoading}
              >
                <option value="">-- Select a doctor --</option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.specialization}) — Rs. {doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="book-date">Date</label>
                <input
                  id="book-date"
                  type="date"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="book-slot">Time Slot</label>
                <select
                  id="book-slot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {ALLOWED_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="book-visit-type">Visit Type</label>
              <select
                id="book-visit-type"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-person (100% consultation fee)</option>
                <option value="video">Video Consultation (20% discount — 80% fee)</option>
              </select>
            </div>

            <div className="fee-summary" aria-live="polite">
              <span>Estimated Payable Fee</span>
              <strong>{payableFee !== null ? `Rs. ${payableFee}` : '—'}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Booking Appointment…' : 'Confirm Appointment'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

