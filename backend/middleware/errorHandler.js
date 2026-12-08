/**
 * Global Express error handler returning structured JSON without stack traces.
 */
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
    });
  }

  if (err.code === 11000) {
    let message = 'Duplicate record conflict.';
    if (err.keyPattern && err.keyPattern.email) {
      message = 'An account with this email already exists.';
    } else if (err.keyPattern && err.keyPattern.doctorId) {
      message = 'This time slot is already booked for the selected doctor.';
    } else if (err.keyPattern && err.keyPattern.appointmentNo) {
      message = 'Appointment number collision occurred. Please try again.';
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier format.',
    });
  }

  const statusCode = err.statusCode && err.statusCode >= 400 && err.statusCode < 500
    ? err.statusCode
    : 500;

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error.' : err.message,
  });
};

module.exports = errorHandler;

