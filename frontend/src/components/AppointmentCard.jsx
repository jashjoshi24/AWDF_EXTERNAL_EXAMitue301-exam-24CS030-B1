const STATUS_COLOR_MAP = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

/**
 * Formats an ISO date string or Date object as DD/MM/YYYY using UTC date fields.
 */
function formatDateDDMMYYYY(dateValue) {
  if (!dateValue) return '--/--/----';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '--/--/----';

  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Presentational card displaying a single clinic appointment.
 */
export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusColor = STATUS_COLOR_MAP[status] || 'grey';

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="appointment-doctor">{doctorName}</h3>
        </div>
        <div className="appointment-badges">
          {visitType === 'video' && <span className="tag-video">VIDEO</span>}
          <span className={`status-badge status-${statusColor}`}>{status}</span>
        </div>
      </div>

      <dl className="appointment-details">
        <div className="detail-item">
          <dt>Date</dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>
        <div className="detail-item">
          <dt>Time Slot</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div className="detail-item">
          <dt>Visit Type</dt>
          <dd className="capitalize">{visitType}</dd>
        </div>
        <div className="detail-item">
          <dt>Payable Fee</dt>
          <dd className="fee-value">Rs. {fee}</dd>
        </div>
      </dl>

      {status === 'booked' && typeof onCancel === 'function' && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </article>
  );
}

