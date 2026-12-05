const User = require('../models/User')
const Donation = require('../models/Donation')

// ADMIN DASHBOARD STATISTICS
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalOrganizers,
      totalNGOs,
      totalDonations,
      availableDonations,
      pendingRequests,
      approvedRequests,
      completedCollections
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'organizer' }),
      User.countDocuments({ role: 'ngo' }),
      Donation.countDocuments(),
      Donation.countDocuments({ status: 'Available' }),
      Donation.countDocuments({
        'ngoRequest.requestStatus': 'Pending'
      }),
      Donation.countDocuments({
        'ngoRequest.requestStatus': 'Approved'
      }),
      Donation.countDocuments({ status: 'Collected' })
    ])

    res.status(200).json({
      totalUsers,
      totalOrganizers,
      totalNGOs,
      totalDonations,
      availableDonations,
      pendingRequests,
      approvedRequests,
      completedCollections
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to load dashboard statistics',
      error: error.message
    })
  }
}

// GET ALL USERS
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({
      role: { $ne: 'admin' }
    })
      .select('-password')
      .sort({ createdAt: -1 })

    res.status(200).json({
      count: users.length,
      users
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve users',
      error: error.message
    })
  }
}

// ACTIVATE OR DEACTIVATE A USER
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params
    const { isActive } = req.body

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'Please provide a valid account status'
      })
    }

    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        message: 'Admin accounts cannot be changed here'
      })
    }

    user.isActive = isActive
    await user.save()

    res.status(200).json({
      message: isActive
        ? 'User account activated successfully'
        : 'User account deactivated successfully',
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
      message: 'Unable to update user status',
      error: error.message
    })
  }
}

// GET ALL DONATIONS
exports.getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate('organizer', 'name email phone')
      .populate('ngoRequest.ngo', 'name email phone')
      .sort({ createdAt: -1 })

    res.status(200).json({
      count: donations.length,
      donations
    })
  } catch (error) {
    res.status(500).json({
      message: 'Unable to retrieve donations',
      error: error.message
    })
  }
}