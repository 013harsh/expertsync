const BASE_URL = 'http://localhost:5000/api';

const getHeaders = (token) => ({
  'Content-Type': 'application/json',
  ...(token && { Authorization: `Bearer ${token}` }),
});

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) {
    // Surface validation errors as readable string
    if (data.errors) {
      const msg = data.errors.map((e) => e.message).join('. ');
      throw new Error(msg);
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
};

export const api = {
  // Auth
  login: (email, password) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    }).then(handleResponse),

  register: (data) =>
    fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then(handleResponse),

  getMe: (token) =>
    fetch(`${BASE_URL}/auth/me`, { headers: getHeaders(token) }).then(handleResponse),

  // Experts
  getExperts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/experts?${query}`).then(handleResponse);
  },

  getExpert: (id) =>
    fetch(`${BASE_URL}/experts/${id}`).then(handleResponse),

  getAvailableSlots: (expertId, date) =>
    fetch(`${BASE_URL}/experts/${expertId}/slots?date=${date}`).then(handleResponse),

  getMyExpertProfile: (token) =>
    fetch(`${BASE_URL}/experts/me`, { headers: getHeaders(token) }).then(handleResponse),

  updateMyExpertProfile: (token, data) =>
    fetch(`${BASE_URL}/experts/me`, {
      method: 'PATCH',
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then(handleResponse),

  // Bookings
  getBookings: (token, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/bookings?${query}`, { headers: getHeaders(token) }).then(handleResponse);
  },

  getBookingById: (token, id) =>
    fetch(`${BASE_URL}/bookings/${id}`, { headers: getHeaders(token) }).then(handleResponse),

  createBooking: (token, data) =>
    fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then(handleResponse),

  updateBookingStatus: (token, id, status) =>
    fetch(`${BASE_URL}/bookings/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(token),
      body: JSON.stringify({ status }),
    }).then(handleResponse),
};

export default api;
