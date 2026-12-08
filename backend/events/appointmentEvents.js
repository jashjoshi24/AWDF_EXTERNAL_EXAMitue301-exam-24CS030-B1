const EventEmitter = require('events');

/**
 * Shared EventEmitter instance for appointment lifecycle events.
 */
class AppointmentEventEmitter extends EventEmitter {}

module.exports = new AppointmentEventEmitter();

