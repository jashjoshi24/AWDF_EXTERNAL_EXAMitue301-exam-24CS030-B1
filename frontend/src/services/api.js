const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Executes an HTTP request against the MediSlot backend API.
 * Throws an Error annotated with `.status` when response is not ok.
 */
async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const registerUser = (payload) =>
  apiRequest('/api/v1/auth/register', { method: 'POST', body: payload });

export const loginUser = (payload) =>
  apiRequest('/api/v1/auth/login', { method: 'POST', body: payload });

export const fetchDoctors = () => apiRequest('/api/v1/doctors');

export const toggleDoctorAvailability = (doctorId, token, isAvailable) =>
  apiRequest(`/api/v1/doctors/${doctorId}`, {
    method: 'PATCH',
    token,
    body: typeof isAvailable === 'boolean' ? { isAvailable } : {},
  });

export const createAppointment = (payload, token) =>
  apiRequest('/api/v1/appointments', {
    method: 'POST',
    token,
    body: payload,
  });

export const fetchMyAppointments = (token) =>
  apiRequest('/api/v1/appointments/my', { token });

export const fetchAllAppointments = (token) =>
  apiRequest('/api/v1/appointments', { token });

export const cancelAppointment = (appointmentId, token) =>
  apiRequest(`/api/v1/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    token,
  });

export const updateAppointmentStatus = (appointmentId, status, token) =>
  apiRequest(`/api/v1/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    token,
    body: { status },
  });

