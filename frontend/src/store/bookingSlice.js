import { createSlice } from '@reduxjs/toolkit';

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    bookings: [],
    currentBooking: null, // booking in progress
    loading: false,
    error: null,
  },
  reducers: {
    setBookings(state, action) {
      state.bookings = action.payload;
    },
    startBooking(state, action) {
      // action.payload: { expert, selectedDate, selectedTime }
      state.currentBooking = action.payload;
    },
    clearCurrentBooking(state) {
      state.currentBooking = null;
    },
    addBooking(state, action) {
      state.bookings.unshift(action.payload);
    },
    updateBookingStatus(state, action) {
      const { id, status } = action.payload;
      const booking = state.bookings.find(b => b.id === id);
      if (booking) booking.status = status;
    },
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
  },
});

export const {
  setBookings, startBooking, clearCurrentBooking,
  addBooking, updateBookingStatus, setLoading, setError,
} = bookingSlice.actions;
export default bookingSlice.reducer;
