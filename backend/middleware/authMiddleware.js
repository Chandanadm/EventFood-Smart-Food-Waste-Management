
const jwt = require('jsonwebtoken')
const User = require('../models/User')

// VERIFY TOKEN AND CHECK USER ACCOUNT
const protect = async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return res.status(401).json({
      message: 'Not authorized. Please login.'
    })
  }

  try {
    // Verify JWT token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    // Check user directly in MongoDB
    const user = await User.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({
        message: 'User account not found. Please login again.'
      })
    }

    // Block deactivated accounts
    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact the administrator.'
      })
    }

    // Store current database user in request
    req.user = {
      id: user._id,
      role: user.role,
      name: user.name,
      email: user.email,
      isActive: user.isActive
    }

    next()

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token'
    })
  }
}

// CHECK USER ROLE
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to access this resource'
      })
    }

    next()
  }
}

module.exports = {
  protect,
  authorizeRoles
}
