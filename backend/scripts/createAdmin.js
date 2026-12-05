
const mongoose = require('mongoose')
const dotenv = require('dotenv')
const bcrypt = require('bcryptjs')
const readline = require('readline/promises')
const User = require('../models/User')

dotenv.config()

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

const createAdmin = async () => {
  try {
    console.log('\n========== EVENTFOOD ADMIN SETUP ==========\n')

    const name = (await rl.question('Enter Admin name: ')).trim()
    const email = (await rl.question('Enter Admin email: '))
      .trim()
      .toLowerCase()
    const phone = (await rl.question('Enter Admin phone: ')).trim()
    const password = await rl.question('Enter Admin password (minimum 12 characters): ')

    if (!name || !email || !phone || !password) {
      throw new Error('All fields are required.')
    }

    if (password.length < 12) {
      throw new Error('Admin password must contain at least 12 characters.')
    }

    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from your .env file.')
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from your .env file.')
    }

    await mongoose.connect(process.env.MONGO_URI)

    console.log('\nMongoDB connected.')

    const existingUser = await User.findOne({ email })

    if (existingUser) {
      throw new Error(
        'This email is already registered. Choose another email.'
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const admin = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'admin',
      isActive: true
    })

    console.log('\nAdmin account created successfully!')
    console.log('--------------------------------------')
    console.log('Name:', admin.name)
    console.log('Email:', admin.email)
    console.log('Role:', admin.role)
    console.log('Account Status:', admin.isActive ? 'Active' : 'Inactive')
    console.log('--------------------------------------')
    console.log('You can now log in using this Admin account.')

  } catch (error) {
    console.error('\nAdmin setup failed:', error.message)
  } finally {
    await mongoose.disconnect()
    rl.close()
  }
}

createAdmin()
