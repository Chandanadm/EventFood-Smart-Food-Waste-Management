
const express = require('express')
const router = express.Router()

const {
  createDonation,
  getMyDonations,
  getAvailableDonations,
  requestDonation,
  getMyRequests,
  updateRequestStatus,
  markDonationCollected,
  updateDonation,
  deleteDonation
} = require('../controllers/donationController')

const {
  protect,
  authorizeRoles
} = require('../middleware/authMiddleware')

// ORGANIZER ROUTES

router.post(
  '/',
  protect,
  authorizeRoles('organizer'),
  createDonation
)

router.get(
  '/my',
  protect,
  authorizeRoles('organizer'),
  getMyDonations
)

router.patch(
  '/:id',
  protect,
  authorizeRoles('organizer'),
  updateDonation
)

router.delete(
  '/:id',
  protect,
  authorizeRoles('organizer'),
  deleteDonation
)

router.patch(
  '/:id/request-status',
  protect,
  authorizeRoles('organizer'),
  updateRequestStatus
)

router.patch(
  '/:id/collect',
  protect,
  authorizeRoles('organizer'),
  markDonationCollected
)


// NGO ROUTES

router.get(
  '/available',
  protect,
  authorizeRoles('ngo'),
  getAvailableDonations
)

router.get(
  '/my-requests',
  protect,
  authorizeRoles('ngo'),
  getMyRequests
)

router.post(
  '/:id/request',
  protect,
  authorizeRoles('ngo'),
  requestDonation
)

module.exports = router
