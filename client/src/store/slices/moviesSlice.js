// src/store/slices/moviesSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

export const fetchMovies = createAsyncThunk('movies/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/movies', { params })
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const fetchMovieById = createAsyncThunk('movies/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/movies/${id}`)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const fetchTrending = createAsyncThunk('movies/trending', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/movies/trending')
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const moviesSlice = createSlice({
  name: 'movies',
  initialState: {
    list: [],
    trending: [],
    upcoming: [],
    currentMovie: null,
    total: 0,
    loading: false,
    error: null,
    filters: { genre: '', language: '', rating: '', search: '' },
  },
  reducers: {
    setFilters: (s, a) => { s.filters = { ...s.filters, ...a.payload } },
    clearCurrentMovie: (s) => { s.currentMovie = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovies.pending, (s) => { s.loading = true })
      .addCase(fetchMovies.fulfilled, (s, a) => {
        s.loading = false
        s.list = a.payload.movies || a.payload
        s.total = a.payload.total || s.list.length
      })
      .addCase(fetchMovies.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchMovieById.pending, (s) => { s.loading = true })
      .addCase(fetchMovieById.fulfilled, (s, a) => { s.loading = false; s.currentMovie = a.payload })
      .addCase(fetchMovieById.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchTrending.fulfilled, (s, a) => { s.trending = a.payload })
  },
})

export const { setFilters, clearCurrentMovie } = moviesSlice.actions
export default moviesSlice.reducer
