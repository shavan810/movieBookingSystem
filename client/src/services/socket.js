// src/services/socket.js — Socket.IO client
import { io } from 'socket.io-client'

let socket = null

export const connectSocket = (token) => {
  socket = io('/', {
    auth: { token },
    transports: ['websocket'],
  })

  socket.on('connect', () => console.log('Socket connected:', socket.id))
  socket.on('disconnect', () => console.log('Socket disconnected'))
  return socket
}

export const getSocket = () => socket

export const joinShowRoom = (showId) => {
  if (socket) socket.emit('join_show', showId)
}

export const leaveShowRoom = (showId) => {
  if (socket) socket.emit('leave_show', showId)
}

export const onSeatUpdate = (callback) => {
  if (socket) socket.on('seat_update', callback)
}

export const offSeatUpdate = () => {
  if (socket) socket.off('seat_update')
}

export const disconnectSocket = () => {
  if (socket) { socket.disconnect(); socket = null }
}
