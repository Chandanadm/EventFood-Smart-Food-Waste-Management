
const mongoose = require('mongoose')

const donationSchema = new mongoose.Schema(
  {
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    foodName: {
      type: String,
      required: true,
      trim: true
    },

    foodCategory: {
      type: String,
      required: true,
      enum: ['Cooked Food', 'Raw Food', 'Packaged Food', 'Bakery']
    },

    quantity: {
      type: Number,
      required: true,
      min: 1
    },

    quantityUnit: {
      type: String,
      enum: ['Meals', 'Kg', 'Packets'],
      required: true
    },

    eventName: {
      type: String,
      required: true,
      trim: true
    },

    pickupAddress: {
      type: String,
      required: true,
      trim: true
    },

    pickupTime: {
      type: Date,
      required: true
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    status: {
      type: String,
      enum: ['Available', 'Requested', 'Collected', 'Expired'],
      default: 'Available'
    },

    ngoRequest: {
      ngo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      },

      requestMessage: {
        type: String,
        trim: true,
        default: ''
      },

      requestStatus: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
      },

      requestedAt: {
        type: Date,
        default: null
      }
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Donation', donationSchema)
