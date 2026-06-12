// src/store/slices/bookingSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

export const createBooking = createAsyncThunk('booking/create', async (bookingData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/bookings', bookingData)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const fetchMyBookings = createAsyncThunk('booking/myBookings', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/bookings/my')
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const fetchBookingById = createAsyncThunk('booking/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/bookings/${id}`)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    selectedSeats: [],
    selectedShow: null,
    selectedTheater: null,
    currentBooking: null,
    myBookings: [],
    loading: false,
    error: null,
  },
  reducers: {
    toggleSeat: (s, a) => {
      const seat = a.payload
      const idx = s.selectedSeats.findIndex(sc => sc._id === seat._id)
      if (idx >= 0) s.selectedSeats.splice(idx, 1)
      else s.selectedSeats.push(seat)
    },
    clearSeats: (s) => { s.selectedSeats = [] },
    setSelectedShow: (s, a) => { s.selectedShow = a.payload },
    setSelectedTheater: (s, a) => { s.selectedTheater = a.payload },
    clearBooking: (s) => {
      s.selectedSeats = []; s.selectedShow = null
      s.selectedTheater = null; s.currentBooking = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBooking.pending, (s) => { s.loading = true })
      .addCase(createBooking.fulfilled, (s, a) => { s.loading = false; s.currentBooking = a.payload })
      .addCase(createBooking.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchMyBookings.fulfilled, (s, a) => { s.myBookings = a.payload })
      .addCase(fetchBookingById.fulfilled, (s, a) => { s.currentBooking = a.payload })
  },
})

export const { toggleSeat, clearSeats, setSelectedShow, setSelectedTheater, clearBooking } = bookingSlice.actions
export default bookingSlice.reducer
