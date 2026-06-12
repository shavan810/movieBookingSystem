// server/utils/seeder.js — Run with: node utils/seeder.js
require('dotenv').config({ path: '../.env' })
const mongoose = require('mongoose')
const User     = require('../models/User')
const Movie    = require('../models/Movie')
const Theater  = require('../models/Theater')
const Show     = require('../models/Show')

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cinebook'

const MOVIES = [
  { title: 'Interstellar', description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', genre: ['Sci-Fi', 'Drama'], language: 'English', duration: 169, releaseDate: new Date('2014-11-07'), poster: 'https://picsum.photos/seed/interstellar/300/450', banner: 'https://picsum.photos/seed/interstellar_b/1200/600', trailer: 'https://www.youtube.com/watch?v=zSWdZVtXT7E', director: 'Christopher Nolan', cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'], rating: 8.6, category: 'UA', status: 'approved', views: 4520 },
  { title: 'Stree 2', description: 'The terror returns to Chanderi, but this time in a new form.', genre: ['Horror', 'Comedy'], language: 'Hindi', duration: 142, releaseDate: new Date('2024-08-15'), poster: 'https://picsum.photos/seed/stree2/300/450', banner: 'https://picsum.photos/seed/stree2_b/1200/600', director: 'Amar Kaushik', cast: ['Rajkummar Rao', 'Shraddha Kapoor', 'Pankaj Tripathi'], rating: 7.9, category: 'UA', status: 'approved', views: 8900 },
  { title: 'Kalki 2898 AD', description: 'A mythological sci-fi saga set in a dystopian future.', genre: ['Action', 'Sci-Fi'], language: 'Telugu', duration: 180, releaseDate: new Date('2024-06-27'), poster: 'https://picsum.photos/seed/kalki/300/450', banner: 'https://picsum.photos/seed/kalki_b/1200/600', director: 'Nag Ashwin', cast: ['Prabhas', 'Deepika Padukone', 'Amitabh Bachchan'], rating: 7.2, category: 'UA', status: 'approved', views: 12400 },
  { title: 'Animal', description: 'A son\'s undying love for his father.', genre: ['Action', 'Drama'], language: 'Hindi', duration: 204, releaseDate: new Date('2023-12-01'), poster: 'https://picsum.photos/seed/animal/300/450', banner: 'https://picsum.photos/seed/animal_b/1200/600', director: 'Sandeep Reddy Vanga', cast: ['Ranbir Kapoor', 'Rashmika Mandanna', 'Bobby Deol'], rating: 7.5, category: 'A', status: 'approved', views: 9800 },
  { title: 'Jawan', description: 'A man is driven by a personal vendetta to rectify the wrongs in society.', genre: ['Action', 'Thriller'], language: 'Hindi', duration: 169, releaseDate: new Date('2023-09-07'), poster: 'https://picsum.photos/seed/jawan/300/450', banner: 'https://picsum.photos/seed/jawan_b/1200/600', director: 'Atlee', cast: ['Shah Rukh Khan', 'Nayanthara', 'Vijay Sethupathi'], rating: 7.1, category: 'UA', status: 'approved', views: 15600 },
  { title: 'The Dark Knight', description: 'Batman faces the Joker, a criminal mastermind who plunges Gotham into anarchy.', genre: ['Action', 'Drama', 'Thriller'], language: 'English', duration: 152, releaseDate: new Date('2008-07-18'), poster: 'https://picsum.photos/seed/darknight/300/450', banner: 'https://picsum.photos/seed/darknight_b/1200/600', director: 'Christopher Nolan', cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart'], rating: 9.0, category: 'UA', status: 'approved', views: 25000 },
  { title: 'RRR', description: 'A fictional story about two legendary revolutionaries before India\'s Independence.', genre: ['Action', 'Drama'], language: 'Telugu', duration: 187, releaseDate: new Date('2022-03-25'), poster: 'https://picsum.photos/seed/rrr/300/450', banner: 'https://picsum.photos/seed/rrr_b/1200/600', director: 'S.S. Rajamouli', cast: ['N.T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt'], rating: 7.9, category: 'UA', status: 'approved', views: 18200 },
  { title: 'Pushpa: The Rise', description: 'A laborer rises through the ranks of a red sandalwood smuggling syndicate.', genre: ['Action', 'Thriller'], language: 'Telugu', duration: 179, releaseDate: new Date('2021-12-17'), poster: 'https://picsum.photos/seed/pushpa/300/450', banner: 'https://picsum.photos/seed/pushpa_b/1200/600', director: 'Sukumar', cast: ['Allu Arjun', 'Rashmika Mandanna', 'Fahadh Faasil'], rating: 7.5, category: 'UA', status: 'approved', views: 21000 },
]

const THEATERS = [
  { name: 'PVR Cinemas IMAX', address: 'Phoenix Mall, LBS Marg, Kurla West', city: 'Mumbai', state: 'Maharashtra', screens: 8, facilities: ['IMAX', 'Parking', 'Food & Beverages', 'M-Ticket', 'Wheelchair Access'] },
  { name: 'INOX Megaplex', address: 'Select Citywalk, Saket', city: 'Delhi', state: 'Delhi', screens: 6, facilities: ['Dolby Atmos', '4DX', 'Parking', 'Food & Beverages'] },
  { name: 'Cinepolis Gold Class', address: 'Inorbit Mall, Hitech City', city: 'Hyderabad', state: 'Telangana', screens: 5, facilities: ['Parking', 'M-Ticket', 'Food & Beverages'] },
  { name: 'PVR Gold Bengaluru', address: 'VR Mall, Whitefield', city: 'Bengaluru', state: 'Karnataka', screens: 7, facilities: ['IMAX', 'Dolby Atmos', 'Parking'] },
]

async function seed() {
  await mongoose.connect(MONGO_URI)
  console.log('Connected to MongoDB')

  // Clear existing
  await Promise.all([User.deleteMany(), Movie.deleteMany(), Theater.deleteMany(), Show.deleteMany()])
  console.log('Cleared existing data')

  // Admin user
  const admin = await User.create({
    name: 'Admin User', email: 'admin@cinebook.com',
    mobile: '+91 99999 99999', password: 'Admin@123', role: 'admin',
  })

  // Regular user
  await User.create({
    name: 'Test User', email: 'user@cinebook.com',
    mobile: '+91 98765 43210', password: 'User@1234', role: 'user',
  })

  // Contributor
  const contributor = await User.create({
    name: 'Movie Contributor', email: 'contributor@cinebook.com',
    mobile: '+91 87654 32109', password: 'Contrib@123', role: 'contributor',
  })

  console.log('✅ Users seeded')

  // Movies
  const movies = await Movie.insertMany(
    MOVIES.map(m => ({ ...m, uploadedBy: admin._id }))
  )
  console.log('✅ Movies seeded')

  // Theaters
  const theaters = await Theater.insertMany(THEATERS)
  console.log('✅ Theaters seeded')

  // Shows (today + next 3 days for each movie/theater pair)
  const shows = []
  const today = new Date()
  for (let d = 0; d < 4; d++) {
    const date = new Date(today)
    date.setDate(today.getDate() + d)
    const dateStr = date.toISOString().slice(0, 10)
    movies.slice(0, 4).forEach((movie, mi) => {
      theaters.slice(0, 2).forEach((theater, ti) => {
        shows.push({
          movie:    movie._id,
          theater:  theater._id,
          date:     dateStr,
          timings:  ['10:00 AM', '01:30 PM', '05:00 PM', '09:00 PM'],
          prices:   { silver: 150, gold: 250, platinum: 400, vip: 700 },
          bookedSeats: [],
          status: 'active',
        })
      })
    })
  }
  await Show.insertMany(shows)
  console.log('✅ Shows seeded')

  console.log('\n🎬 Seed complete!')
  console.log('─────────────────────────────────────')
  console.log('Admin   → admin@cinebook.com  / Admin@123')
  console.log('User    → user@cinebook.com   / User@1234')
  console.log('Contrib → contributor@cinebook.com / Contrib@123')
  console.log('─────────────────────────────────────')
  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })
