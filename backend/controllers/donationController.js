
const Donation = require('../models/Donation')

const allowedCategories = [
  'Cooked Food',
  'Raw Food',
  'Packaged Food',
  'Bakery'
]

const allowedUnits = ['Meals', 'Kg', 'Packets']

// CREATE DONATION
exports.createDonation = async (req, res) => {
  try {
    const {
      foodName,
      foodCategory,
      quantity,
      quantityUnit,
      eventName,
      pickupAddress,
      pickupTime,
      description
    } = req.body

    if (
      !foodName?.trim() ||
      !foodCategory ||
      quantity === undefined ||
      quantity === '' ||
      !quantityUnit ||
      !eventName?.trim() ||
      !pickupAddress?.trim() ||
      !pickupTime
    ) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      })
    }

    const numericQuantity = Number(quantity)
    const pickupDate = new Date(pickupTime)

    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      return res.status(400).json({
        message: 'Quantity must be greater than zero'
      })
    }

    if (!allowedCategories.includes(foodCategory)) {
      return res.status(400).json({
        message: 'Invalid food category'
      })
    }

    if (!allowedUnits.includes(quantityUnit)) {
      return res.status(400).json({
        message: 'Invalid quantity unit'
      })
    }

    if (
      Number.isNaN(pickupDate.getTime()) ||
      pickupDate <= new Date()
    ) {
      return res.status(400).json({
        message: 'Pickup time must be a valid future date and time'
      })
    }

    const donation = await Donation.create({
      organizer: req.user.id,
      foodName: foodName.trim(),
      foodCategory,
      quantity: numericQuantity,
      quantityUnit,
      eventName: eventName.trim(),
      pickupAddress: pickupAddress.trim(),
      pickupTime: pickupDate,
      description: description || ''
    })

    res.status(201).json({
      message: 'Food donation created successfully',
      donation
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to create donation',
      error: error.message
    })
  }
}


// GET ORGANIZER DONATIONS
exports.getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({
      organizer: req.user.id
    })
      .populate('ngoRequest.ngo', 'name email phone')
      .sort({ createdAt: -1 })

    res.status(200).json({
      count: donations.length,
      donations
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch donations',
      error: error.message
    })
  }
}


// GET AVAILABLE DONATIONS - NGO
exports.getAvailableDonations = async (req, res) => {
  try {
    const donations = await Donation.find({
      status: 'Available',
      pickupTime: { $gt: new Date() }
    })
      .populate('organizer', 'name email phone')
      .sort({ createdAt: -1 })

    res.status(200).json({
      count: donations.length,
      donations
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch available donations',
      error: error.message
    })
  }
}


// REQUEST FOOD - NGO
exports.requestDonation = async (req, res) => {
  try {
    const { requestMessage = '' } = req.body

    const donation = await Donation.findOneAndUpdate(
      {
        _id: req.params.id,
        status: 'Available',
        pickupTime: { $gt: new Date() }
      },
      {
        $set: {
          status: 'Requested',
          'ngoRequest.ngo': req.user.id,
          'ngoRequest.requestMessage': String(requestMessage).trim(),
          'ngoRequest.requestStatus': 'Pending',
          'ngoRequest.requestedAt': new Date()
        }
      },
      { new: true, runValidators: true }
    )

    if (!donation) {
      return res.status(409).json({
        message: 'This donation is no longer available or its pickup time has passed.'
      })
    }

    res.status(200).json({
      message: 'Food request submitted successfully',
      donation
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to request donation',
      error: error.message
    })
  }
}


// GET NGO REQUESTS
exports.getMyRequests = async (req, res) => {
  try {
    const donations = await Donation.find({
      'ngoRequest.ngo': req.user.id
    })
      .populate('organizer', 'name email phone')
      .sort({ 'ngoRequest.requestedAt': -1 })

    res.status(200).json({
      count: donations.length,
      donations
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch your requests',
      error: error.message
    })
  }
}


// APPROVE OR REJECT NGO REQUEST
exports.updateRequestStatus = async (req, res) => {
  try {
    const { requestStatus } = req.body

    if (!['Approved', 'Rejected'].includes(requestStatus)) {
      return res.status(400).json({
        message: 'Request status must be Approved or Rejected'
      })
    }

    const donation = await Donation.findOne({
      _id: req.params.id,
      organizer: req.user.id,
      status: 'Requested',
      'ngoRequest.requestStatus': 'Pending',
      'ngoRequest.ngo': { $ne: null }
    })

    if (!donation) {
      return res.status(404).json({
        message: 'Pending request not found for your donation'
      })
    }

    donation.ngoRequest.requestStatus = requestStatus

    if (requestStatus === 'Rejected') {
      donation.status = 'Available'
    }

    await donation.save()

    res.status(200).json({
      message: `Food request ${requestStatus.toLowerCase()} successfully`,
      donation
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update request status',
      error: error.message
    })
  }
}


// MARK DONATION AS COLLECTED
exports.markDonationCollected = async (req, res) => {
  try {
    const donation = await Donation.findOne({
      _id: req.params.id,
      organizer: req.user.id,
      status: 'Requested',
      'ngoRequest.requestStatus': 'Approved',
      'ngoRequest.ngo': { $ne: null }
    })

    if (!donation) {
      return res.status(404).json({
        message: 'No approved request found for this donation'
      })
    }

    donation.status = 'Collected'
    await donation.save()

    res.status(200).json({
      message: 'Donation marked as collected successfully',
      donation
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update collection status',
      error: error.message
    })
  }
}


// EDIT DONATION
exports.updateDonation = async (req, res) => {
  try {
    const {
      foodName,
      foodCategory,
      quantity,
      quantityUnit,
      eventName,
      pickupAddress,
      pickupTime,
      description
    } = req.body

    if (
      !foodName?.trim() ||
      !foodCategory ||
      quantity === undefined ||
      quantity === '' ||
      !quantityUnit ||
      !eventName?.trim() ||
      !pickupAddress?.trim() ||
      !pickupTime
    ) {
      return res.status(400).json({
        message: 'Please fill in all required fields'
      })
    }

    const numericQuantity = Number(quantity)
    const pickupDate = new Date(pickupTime)

    if (!Number.isFinite(numericQuantity) || numericQuantity <= 0) {
      return res.status(400).json({
        message: 'Quantity must be greater than zero'
      })
    }

    if (!allowedCategories.includes(foodCategory)) {
      return res.status(400).json({
        message: 'Invalid food category'
      })
    }

    if (!allowedUnits.includes(quantityUnit)) {
      return res.status(400).json({
        message: 'Invalid quantity unit'
      })
    }

    if (
      Number.isNaN(pickupDate.getTime()) ||
      pickupDate <= new Date()
    ) {
      return res.status(400).json({
        message: 'Pickup time must be a valid future date and time'
      })
    }

    const donation = await Donation.findOneAndUpdate(
      {
        _id: req.params.id,
        organizer: req.user.id,
        status: 'Available',
        $or: [
          { 'ngoRequest.ngo': null },
          { 'ngoRequest.requestStatus': 'Rejected' }
        ]
      },
      {
        $set: {
          foodName: foodName.trim(),
          foodCategory,
          quantity: numericQuantity,
          quantityUnit,
          eventName: eventName.trim(),
          pickupAddress: pickupAddress.trim(),
          pickupTime: pickupDate,
          description: description || ''
        }
      },
      {
        new: true,
        runValidators: true
      }
    )

    if (!donation) {
      return res.status(409).json({
        message: 'This donation cannot be edited because it has an active request or is no longer available.'
      })
    }

    res.status(200).json({
      message: 'Donation updated successfully',
      donation
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to update donation',
      error: error.message
    })
  }
}


// DELETE DONATION
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findOneAndDelete({
      _id: req.params.id,
      organizer: req.user.id,
      status: 'Available',
      $or: [
        { 'ngoRequest.ngo': null },
        { 'ngoRequest.requestStatus': 'Rejected' }
      ]
    })

    if (!donation) {
      return res.status(409).json({
        message: 'This donation cannot be deleted because it has an active request or is no longer available.'
      })
    }

    res.status(200).json({
      message: 'Donation deleted successfully'
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete donation',
      error: error.message
    })
  }
}
