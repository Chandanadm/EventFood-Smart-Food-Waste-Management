
const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '1d'
    }
  )
}

// USER REGISTRATION
exports.registerUser = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({
        message: 'Please fill in all fields'
      })
    }

    // Only Organizer and NGO can register publicly
    if (!['organizer', 'ngo'].includes(role)) {
      return res.status(403).json({
        message: 'Invalid registration role'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters'
      })
    }

    const normalizedEmail = email.toLowerCase().trim()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role,
      isActive: true
    })

    const token = generateToken(user)

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    })

  } catch (error) {
    res.status(500).json({
      message: 'Registration failed',
      error: error.message
    })
  }
}

// USER LOGIN
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    // Prevent deactivated accounts from logging in
    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact the administrator.'
      })
    }

    const token = generateToken(user)

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    })

  } catch (error) {
    res.status(500).json({
      message: 'Login failed',
      error: error.message
    })
  }
}

// GET CURRENT USER
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated.'
      })
    }

    res.status(200).json({
      user
    })

  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve user',
      error: error.message
    })
  }
}
