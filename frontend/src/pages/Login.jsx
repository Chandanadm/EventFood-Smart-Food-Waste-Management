
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import './Register.css'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      setLoading(true)

      const response = await API.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password
      })

      const user = response.data.user

      localStorage.setItem('eventfood_token', response.data.token)
      localStorage.setItem('eventfood_user', JSON.stringify(user))

      if (user.role === 'organizer') {
        navigate('/organizer-dashboard')
      } else if (user.role === 'ngo') {
        navigate('/ngo-dashboard')
      } else if (user.role === 'admin') {
        navigate('/admin-dashboard')
      } else {
        localStorage.removeItem('eventfood_token')
        localStorage.removeItem('eventfood_user')
        setError('Unsupported account role.')
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Login failed. Please check your details.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-heading">
          <div className="auth-logo">🌿 EventFood</div>
          <h2>Welcome Back!</h2>
          <p>Login to continue making a difference.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <div className="auth-switch">
          Don't have an account?{' '}
          <Link to="/register">Register</Link>
        </div>

        <div className="auth-back">
          <Link to="/">← Back to Home</Link>
        </div>

      </div>
    </div>
  )
}

export default Login
