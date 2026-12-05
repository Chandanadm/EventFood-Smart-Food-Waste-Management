
const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors')

const connectDB = require('./config/db')

dotenv.config()

const app = express()

// Middleware
app.use(cors({
  origin: 'http://localhost:5173'
}))

app.use(express.json())

// Connect MongoDB
connectDB()

// API Routes
app.use('/api/auth', require('./routes/authRoutes'))

app.use('/api/donations', require('./routes/donationRoutes'))

app.use('/api/admin', require('./routes/adminRoutes'))

// Home API
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to EventFood Backend API!'
  })
})

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: 'API route not found'
  })
})

// Global error handler
app.use((error, req, res, next) => {
  console.error(error.stack)

  res.status(500).json({
    message: 'Internal server error'
  })
})

// Start Server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`EventFood Server running on port ${PORT}`)
})
