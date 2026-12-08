import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  fetchAllAppointments,
  fetchDoctors,
  toggleDoctorAvailability,
  updateAppointmentStatus,
} from '../services/api';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function formatDate(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '--/--/----';
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([fetchDoctors(), fetchAllAppointments(token)])
      .then(([docRes, apptRes]) => {
        if (!active) return;
        setDoctors(docRes.doctors || []);
        setAppointments(apptRes.appointments || []);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError(err.message || 'Failed to load doctor panel data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleToggleAvailability = async (doctor) => {
    setFeedback('');
    try {
      const res = await toggleDoctorAvailability(doctor._id, token, !doctor.isAvailable);
      const updated = res.doctor;
      setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
      setFeedback(
        `${updated.name} is now ${updated.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(err.message || 'Failed to update doctor availability.');
    }
  };

  const handleAdvanceStatus = async (appointment) => {
    const nextStatus = NEXT_STATUS[appointment.status];
    if (!nextStatus) return;

    setFeedback('');
    try {
      const res = await updateAppointmentStatus(appointment._id, nextStatus, token);
      const updated = res.appointment;
      setAppointments((prev) =>
        prev.map((a) => (a._id === updated._id ? updated : a))
      );
      setFeedback(`Appointment ${updated.appointmentNo} moved to "${updated.status}".`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(err.message || 'Failed to update appointment status.');
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Doctor Control Panel</h1>
        <p>Manage clinic doctor availability and advance patient consultation statuses.</p>
      </div>

      {feedback && (
        <div className="alert alert-info" role="status">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="loading-banner">Loading doctor workspace…</div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : (
        <div className="panel-stack">
          <div className="card">
            <h2 className="card-title">Doctor Availability (Cache Invalidating)</h2>
            <div className="doctor-admin-grid">
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-admin-card">
                  <div>
                    <div className="doctor-name">{doc.name}</div>
                    <div className="doctor-spec">
                      {doc.specialization} — Rs. {doc.consultationFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${doc.isAvailable ? 'btn-outline' : 'btn-primary'}`}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Appointment Queue ({appointments.length})</h2>
            {appointments.length === 0 ? (
              <p className="muted-text">No appointments recorded yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Booking No</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Slot</th>
                      <th>Type</th>
                      <th>Fee</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appt) => {
                      const nextStatus = NEXT_STATUS[appt.status];
                      return (
                        <tr key={appt._id}>
                          <td className="mono">{appt.appointmentNo}</td>
                          <td>{appt.patientId?.name || 'Patient'}</td>
                          <td>{appt.doctorId?.name || 'Doctor'}</td>
                          <td>{formatDate(appt.date)}</td>
                          <td>{appt.timeSlot}</td>
                          <td className="capitalize">{appt.visitType}</td>
                          <td>Rs. {appt.fee}</td>
                          <td>
                            <span className="status-pill">{appt.status}</span>
                          </td>
                          <td>
                            {nextStatus ? (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleAdvanceStatus(appt)}
                              >
                                Move to {nextStatus}
                              </button>
                            ) : (
                              <span className="muted-text">No transition</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

