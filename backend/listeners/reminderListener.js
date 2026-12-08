const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

/**
 * Registers the appointment-booked listener exactly once at server startup.
 * Simulates an asynchronous 2-second SMS reminder without blocking HTTP responses.
 */
const registerReminderListener = () => {
  if (isRegistered) {
    return;
  }

  appointmentEvents.on('appointment-booked', ({ appointmentNo, doctorName, date, timeSlot }) => {
    try {
      const startTime = new Date().toISOString();
      const formattedDate = new Date(date).toISOString().slice(0, 10);
      console.log(
        `[REMINDER] start [${startTime}] Appointment ${appointmentNo} | ${doctorName} | ${formattedDate} ${timeSlot}`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done [${doneTime}] Simulated SMS reminder dispatched for ${appointmentNo}`
          );
        } catch (innerErr) {
          console.error('[REMINDER] error during simulated dispatch:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[REMINDER] listener error:', err.message);
    }
  });

  appointmentEvents.on('error', (err) => {
    console.error('[REMINDER] EventEmitter error:', err.message);
  });

  isRegistered = true;
};

module.exports = registerReminderListener;

