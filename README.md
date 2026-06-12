# 🎬 CineBook — Movie Ticket Booking Platform

A full-stack, production-ready movie ticket booking website built with the **MERN stack** (MongoDB, Express, React, Node.js). Inspired by BookMyShow, Netflix, and IMDb.

---

## ✨ Features

### 🎟 User
- Browse trending & upcoming movies
- Full-text search (title, actor, director)
- Movie details with trailer, cast, synopsis
- Theater & date selection
- **Real-time seat selection** (Socket.IO)
- Razorpay payment gateway
- QR code booking confirmation
- Email confirmation after booking
- Booking history & cancellation
- Movie wishlist
- Review & rating system

### 🎬 Contributor
- Submit new movies for review
- Dashboard with stats (views, approved, pending, rejected)
- Leaderboard (top contributors by movies, views, rating)

### 🔧 Admin Panel
- Dashboard with live analytics (Recharts)
- Full CRUD for Movies, Theaters, Shows
- User management (view, delete, change role)
- Contributor movie approval workflow
- Booking management & cancellation

### 🔐 Authentication
- JWT + bcrypt
- Register / Login / Logout
- Forgot & Reset Password (email link)
- Role-based access (user / contributor / admin)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or Atlas)

### 1 — Clone & Install

```bash
git clone <repo-url>
cd cinebook
npm run install:all
```

### 2 — Configure Environment

```bash
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI, JWT secret, etc.
```

### 3 — Seed the Database (optional but recommended)

```bash
npm run seed
```

This creates:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cinebook.com | Admin@123 |
| User | user@cinebook.com | User@1234 |
| Contributor | contributor@cinebook.com | Contrib@123 |

### 4 — Run

```bash
# Terminal 1 — Backend (port 5000)
npm run dev:server

# Terminal 2 — Frontend (port 5173)
npm run dev:client
```

Open **http://localhost:5173**

---

## 📁 Project Structure

```
cinebook/
├── client/                        # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/              # AuthModal
│   │   │   ├── common/            # Skeleton loaders
│   │   │   ├── layout/            # Navbar, Footer, AdminLayout
│   │   │   └── movies/            # MovieCard
│   │   ├── pages/
│   │   │   ├── user/              # Home, Movies, Detail, Seats, Payment, Booking, Profile …
│   │   │   ├── admin/             # Dashboard, Movies, Theaters, Shows, Bookings, Users, Approvals
│   │   │   └── contributor/       # Dashboard, Submit, Leaderboard
│   │   ├── services/
│   │   │   ├── api.js             # Axios instance
│   │   │   └── socket.js          # Socket.IO client
│   │   └── store/
│   │       └── slices/            # authSlice, moviesSlice, bookingSlice, uiSlice
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── server/                        # Express + Socket.IO backend
    ├── controllers/               # authController, moviesController, …
    ├── middleware/                # auth.js (JWT + RBAC)
    ├── models/                    # User, Movie, Theater, Screen, Show, Booking, Payment
    ├── routes/                    # auth, movies, theaters, shows, bookings, payments, contributor, admin
    ├── utils/
    │   ├── sendEmail.js           # Nodemailer helper
    │   └── seeder.js              # DB seed script
    └── server.js                  # Entry point
```

---

## 🌐 API Reference

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET  | `/api/movies` | List movies (with filters) |
| GET  | `/api/movies/trending` | Trending movies |
| GET  | `/api/movies/:id` | Movie details |
| GET  | `/api/theaters` | List theaters |
| GET  | `/api/shows` | List shows |
| POST | `/api/bookings` | Create booking |
| GET  | `/api/bookings/my` | User's bookings |
| POST | `/api/payments/create` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |
| POST | `/api/contributor/movies` | Submit movie |
| GET  | `/api/contributors/leaderboard` | Leaderboard |
| GET  | `/api/admin/stats` | Admin stats |
| PUT  | `/api/admin/approve-movie/:id` | Approve movie |

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#0F172A` |
| Surface | `#1E293B` |
| Primary (Red) | `#EF4444` |
| Accent (Amber) | `#F59E0B` |
| Muted text | `#64748B` |

---

## 🔑 Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing key |
| `RAZORPAY_KEY_ID` | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key |
| `SMTP_EMAIL` | Email for notifications |
| `SMTP_PASSWORD` | Email app password |
| `CLIENT_URL` | Frontend URL (CORS) |

---

## 📦 Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Redux Toolkit, Framer Motion, Recharts, Socket.IO-client, React Router v6, QRCode.react

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Socket.IO, Razorpay, Nodemailer

---

## 📝 License

MIT © 2024 CineBook
