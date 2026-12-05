const express = require('express')
const router = express.Router()

const {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
  getAllDonations
} = require('../controllers/adminController')

const {
  protect,
  authorizeRoles
} = require('../middleware/authMiddleware')

// All Admin routes require Admin login
router.use(protect)
router.use(authorizeRoles('admin'))

router.get('/stats', getDashboardStats)

router.get('/users', getAllUsers)

router.patch('/users/:userId/status', updateUserStatus)

router.get('/donations', getAllDonations)

module.exports = router