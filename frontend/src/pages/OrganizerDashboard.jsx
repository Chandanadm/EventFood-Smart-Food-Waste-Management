
import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  FaLeaf,
  FaPlus,
  FaUtensils,
  FaClipboardList,
  FaCheckCircle,
  FaSignOutAlt,
  FaMapMarkerAlt,
  FaClock,
  FaBoxOpen,
  FaBell,
  FaSyncAlt,
  FaTimes,
  FaEnvelope,
  FaPhone,
  FaHandHoldingHeart,
  FaArrowRight,
  FaHourglassHalf,
  FaEdit,
  FaTrash,
  FaSearch,
  FaEye,
  FaFilter,
  FaCalendarAlt,
  FaChartLine,
  FaHeart,
  FaUsers,
  FaChevronRight,
  FaCheck,
  FaExclamationCircle,
  FaImage,
  FaHistory,
  FaBellSlash
} from 'react-icons/fa'

import API from '../services/api'
import './OrganizerDashboard.css'

const initialForm = {
  foodName: '',
  foodCategory: 'Cooked Food',
  quantity: '',
  quantityUnit: 'Meals',
  eventName: '',
  pickupAddress: '',
  pickupTime: '',
  description: ''
}

function toLocalDateTime(date) {
  const value = new Date(date)
  const offset = value.getTimezoneOffset()
  const localDate = new Date(value.getTime() - offset * 60000)
  return localDate.toISOString().slice(0, 16)
}

function OrganizerDashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(
    localStorage.getItem('eventfood_user') || '{}'
  )

  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [actionId, setActionId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedDonation, setSelectedDonation] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')

  const [formData, setFormData] = useState(initialForm)

  const loadDonations = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true)

      const response = await API.get('/donations/my')
      setDonations(response.data.donations || [])
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load donations.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadDonations()
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    setSuccess('')
    loadDonations(false)
  }

  const handleChange = (e) => {
    setFormData(previous => ({
      ...previous,
      [e.target.name]: e.target.value
    }))
  }

  const openCreateForm = () => {
    setEditingId(null)
    setFormData(initialForm)
    setShowForm(true)
    setSuccess('')
    setError('')
    setSelectedDonation(null)

    setTimeout(() => {
      document.getElementById('donation-form')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  const openEditForm = (donation) => {
    setEditingId(donation._id)

    setFormData({
      foodName: donation.foodName || '',
      foodCategory: donation.foodCategory || 'Cooked Food',
      quantity: donation.quantity ?? '',
      quantityUnit: donation.quantityUnit || 'Meals',
      eventName: donation.eventName || '',
      pickupAddress: donation.pickupAddress || '',
      pickupTime: toLocalDateTime(donation.pickupTime),
      description: donation.description || ''
    })

    setShowForm(true)
    setSuccess('')
    setError('')
    setSelectedDonation(null)

    setTimeout(() => {
      document.getElementById('donation-form')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(initialForm)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      setSubmitting(true)

      const payload = {
        ...formData,
        quantity: Number(formData.quantity)
      }

      if (editingId) {
        const response = await API.patch(
          `/donations/${editingId}`,
          payload
        )

        setSuccess(
          response.data.message || 'Donation updated successfully!'
        )
      } else {
        const response = await API.post('/donations', payload)

        setSuccess(
          response.data.message || 'Donation created successfully!'
        )
      }

      closeForm()
      await loadDonations(false)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save donation. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (donation) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${donation.foodName}"?`
    )

    if (!confirmed) return

    try {
      setActionId(donation._id)
      setError('')
      setSuccess('')

      const response = await API.delete(
        `/donations/${donation._id}`
      )

      setSuccess(
        response.data.message || 'Donation deleted successfully!'
      )

      if (selectedDonation?._id === donation._id) {
        setSelectedDonation(null)
      }

      await loadDonations(false)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete donation.'
      )
    } finally {
      setActionId(null)
    }
  }

  const handleRequestAction = async (donationId, requestStatus) => {
    const action = requestStatus === 'Approved' ? 'approve' : 'reject'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this NGO request?`
    )

    if (!confirmed) return

    try {
      setActionId(donationId)
      setError('')
      setSuccess('')

      await API.patch(
        `/donations/${donationId}/request-status`,
        { requestStatus }
      )

      setSuccess(
        requestStatus === 'Approved'
          ? 'NGO request approved successfully!'
          : 'NGO request rejected successfully.'
      )

      await loadDonations(false)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} this request.`
      )
    } finally {
      setActionId(null)
    }
  }

  const handleCollected = async (donationId) => {
    const confirmed = window.confirm(
      'Confirm that the NGO has collected this food donation?'
    )

    if (!confirmed) return

    try {
      setActionId(donationId)
      setError('')
      setSuccess('')

      await API.patch(`/donations/${donationId}/collect`)

      setSuccess('Donation marked as collected successfully!')
      await loadDonations(false)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update collection status.'
      )
    } finally {
      setActionId(null)
    }
  }

  const logout = () => {
    localStorage.removeItem('eventfood_token')
    localStorage.removeItem('eventfood_user')
    navigate('/login')
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  const totalDonations = donations.length

  const availableDonations = donations.filter(
    item => item.status === 'Available'
  ).length

  const completedDonations = donations.filter(
    item => item.status === 'Collected'
  ).length

  const pendingRequests = donations.filter(
    item =>
      item.ngoRequest?.ngo &&
      item.ngoRequest?.requestStatus === 'Pending'
  ).length

  const totalQuantity = donations.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  )

  const notifications = donations.filter(
    item =>
      item.ngoRequest?.ngo &&
      item.ngoRequest?.requestStatus === 'Pending'
  )

  const filteredDonations = useMemo(() => {
    return donations.filter(donation => {
      const search = searchTerm.toLowerCase()

      const matchesSearch =
        donation.foodName?.toLowerCase().includes(search) ||
        donation.eventName?.toLowerCase().includes(search) ||
        donation.pickupAddress?.toLowerCase().includes(search)

      const matchesStatus =
        statusFilter === 'All' ||
        donation.status === statusFilter

      const matchesCategory =
        categoryFilter === 'All' ||
        donation.foodCategory === categoryFilter

      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [donations, searchTerm, statusFilter, categoryFilter])

  const canManageDonation = (donation) => {
    const requestStatus = donation.ngoRequest?.requestStatus

    return (
      donation.status === 'Available' &&
      (!donation.ngoRequest?.ngo || requestStatus === 'Rejected')
    )
  }

  return (
    <div className="organizer-layout">

      <aside className="organizer-sidebar">
        <div className="organizer-brand">
          <div className="brand-icon">
            <FaLeaf />
          </div>
          <span>Event<span className="brand-highlight">Food</span></span>
        </div>

        <div className="sidebar-caption">WORKSPACE</div>

        <nav className="sidebar-links">
          <a href="#overview" className="sidebar-link active">
            <FaClipboardList /> Overview
          </a>

          <a href="#donations" className="sidebar-link">
            <FaUtensils /> My Donations
            <FaChevronRight className="sidebar-chevron" />
          </a>

          <a
            href="#donations"
            className="sidebar-link"
            onClick={() => setShowNotifications(false)}
          >
            <FaBell /> NGO Requests
            {pendingRequests > 0 && (
              <span className="sidebar-notification">
                {pendingRequests}
              </span>
            )}
          </a>
        </nav>

        <div className="sidebar-promo">
          <div className="sidebar-promo-icon">
            <FaHeart />
          </div>
          <h4>Share more. Waste less.</h4>
          <p>Your small contribution can make a big difference.</p>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {(user.name || 'O').charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user-info">
              <strong>{user.name || 'Organizer'}</strong>
              <small>Event Organizer</small>
            </div>
          </div>

          <button className="sidebar-logout" onClick={logout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <main className="organizer-main">

        <header className="organizer-topbar" id="overview">
          <div className="topbar-heading">
            <span className="dashboard-label">ORGANIZER WORKSPACE</span>
            <h1>Dashboard Overview</h1>
            <p>Welcome back, {user.name || 'Organizer'}! Manage your food donations here.</p>
          </div>

          <div className="topbar-actions">
            <div className="notification-wrapper">
              <button
                className={`notification-bell ${showNotifications ? 'bell-active' : ''}`}
                onClick={() => setShowNotifications(previous => !previous)}
                title="Notifications"
                aria-label="Show notifications"
              >
                <FaBell />
                {pendingRequests > 0 && (
                  <span className="notification-count">
                    {pendingRequests}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-dropdown-header">
                    <div>
                      <h3>Notifications</h3>
                      <p>You have {pendingRequests} pending request(s)</p>
                    </div>
                    <button
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      <FaTimes />
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="notification-empty">
                      <FaBellSlash />
                      <strong>You're all caught up!</strong>
                      <span>No pending NGO requests.</span>
                    </div>
                  ) : (
                    <div className="notification-items">
                      {notifications.map(item => (
                        <button
                          className="notification-item"
                          key={item._id}
                          onClick={() => {
                            setShowNotifications(false)
                            document.getElementById('donations')?.scrollIntoView({
                              behavior: 'smooth'
                            })
                          }}
                        >
                          <span className="notification-item-icon">
                            <FaHandHoldingHeart />
                          </span>
                          <span className="notification-item-content">
                            <strong>New NGO request</strong>
                            <span>
                              {item.ngoRequest?.ngo?.name || 'An NGO'} requested {item.foodName}
                            </span>
                            <small>{item.eventName}</small>
                          </span>
                          <FaChevronRight className="notification-arrow" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="notification-footer">
                    <span>Updates are based on your donation requests.</span>
                  </div>
                </div>
              )}
            </div>

            <button
              className="refresh-dashboard-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh dashboard"
            >
              <FaSyncAlt className={refreshing ? 'spin-icon' : ''} />
            </button>

            <button
              className="create-donation-btn"
              onClick={openCreateForm}
            >
              <FaPlus /> Create Donation
            </button>
          </div>
        </header>

        <section className="organizer-hero">
          <div className="hero-image-overlay"></div>
          <div className="hero-content">
            <span className="hero-tag">
              <FaHeart /> FOOD WITH PURPOSE
            </span>
            <h2>Make Every Event Meal Count.</h2>
            <p>
              Turn surplus food into meaningful support.
              Connect with NGOs and help build a world with less food waste.
            </p>
            <button onClick={openCreateForm} className="hero-button">
              Share Surplus Food <FaArrowRight />
            </button>
          </div>

          <div className="hero-floating-card">
            <div className="hero-floating-icon">
              <FaHandHoldingHeart />
            </div>
            <div>
              <strong>Share the goodness</strong>
              <span>One donation at a time</span>
            </div>
          </div>
        </section>

        {success && (
          <div className="alert-success">
            <FaCheckCircle /> {success}
            <button onClick={() => setSuccess('')} aria-label="Dismiss">
              <FaTimes />
            </button>
          </div>
        )}

        {error && (
          <div className="alert-error">
            <FaExclamationCircle /> {error}
            <button onClick={() => setError('')} aria-label="Dismiss">
              <FaTimes />
            </button>
          </div>
        )}

        <section className="stats-heading">
          <div>
            <span className="section-mini-label">YOUR PERFORMANCE</span>
            <h2>Donation Overview</h2>
            <p>A quick look at your food-sharing activity.</p>
          </div>
          <span className="live-indicator">
            <span></span> Live data
          </span>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon green"><FaClipboardList /></div>
            <div>
              <p>Total Donations</p>
              <h2>{totalDonations}</h2>
              <small>All donation records</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange"><FaBoxOpen /></div>
            <div>
              <p>Available Donations</p>
              <h2>{availableDonations}</h2>
              <small>Waiting for NGOs</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple"><FaHourglassHalf /></div>
            <div>
              <p>Pending Requests</p>
              <h2>{pendingRequests}</h2>
              <small>Needs your attention</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue"><FaCheckCircle /></div>
            <div>
              <p>Completed Pickups</p>
              <h2>{completedDonations}</h2>
              <small>Successfully collected</small>
            </div>
          </div>
        </section>

        <section className="organizer-impact-strip">
          <div>
            <span className="impact-icon"><FaUtensils /></span>
            <span className="impact-label">Total quantity listed</span>
            <strong>{totalQuantity}</strong>
            <small>Units across all donations</small>
          </div>

          <div>
            <span className="impact-icon"><FaHandHoldingHeart /></span>
            <span className="impact-label">Successful collections</span>
            <strong>{completedDonations}</strong>
            <small>Donations collected by NGOs</small>
          </div>

          <div>
            <span className="impact-icon"><FaCalendarAlt /></span>
            <span className="impact-label">Latest activity</span>
            <strong className="latest-activity">
              {donations.length
                ? formatDate(donations[0].createdAt)
                : 'No activity yet'}
            </strong>
            <small>Most recent donation record</small>
          </div>
        </section>

        {showForm && (
          <section className="donation-form-card" id="donation-form">
            <div className="section-heading">
              <div>
                <span className="section-mini-label">DONATION MANAGEMENT</span>
                <h2>{editingId ? 'Edit Food Donation' : 'Create a Donation'}</h2>
                <p>Provide the details so NGOs can collect your surplus food.</p>
              </div>

              <button
                className="close-form-btn"
                onClick={closeForm}
                type="button"
                aria-label="Close form"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Food Name *</label>
                  <input
                    name="foodName"
                    value={formData.foodName}
                    onChange={handleChange}
                    placeholder="Example: Vegetable Rice"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Food Category *</label>
                  <select
                    name="foodCategory"
                    value={formData.foodCategory}
                    onChange={handleChange}
                    required
                  >
                    <option>Cooked Food</option>
                    <option>Raw Food</option>
                    <option>Packaged Food</option>
                    <option>Bakery</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    min="1"
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Quantity Unit *</label>
                  <select
                    name="quantityUnit"
                    value={formData.quantityUnit}
                    onChange={handleChange}
                    required
                  >
                    <option>Meals</option>
                    <option>Kg</option>
                    <option>Packets</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Event Name *</label>
                  <input
                    name="eventName"
                    value={formData.eventName}
                    onChange={handleChange}
                    placeholder="Example: Wedding Reception"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Pickup Date & Time *</label>
                  <input
                    type="datetime-local"
                    name="pickupTime"
                    value={formData.pickupTime}
                    onChange={handleChange}
                    min={toLocalDateTime(new Date(Date.now() + 60000))}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Pickup Address *</label>
                  <input
                    name="pickupAddress"
                    value={formData.pickupAddress}
                    onChange={handleChange}
                    placeholder="Enter complete event pickup address"
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Additional Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe the food, packaging and other important details..."
                    rows="4"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-donation-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving...'
                    : editingId
                      ? <><FaCheck /> Save Changes</>
                      : <><FaPlus /> Post Donation</>}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="donations-section" id="donations">
          <div className="section-heading donations-heading">
            <div>
              <span className="section-mini-label">FOOD MANAGEMENT</span>
              <h2>My Donations</h2>
              <p>Manage your food listings and NGO collection requests.</p>
            </div>

            <button
              className="refresh-list-btn"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <FaSyncAlt className={refreshing ? 'spin-icon' : ''} />
              Refresh
            </button>
          </div>

          <div className="donation-toolbar">
            <div className="donation-search">
              <FaSearch />
              <input
                type="text"
                placeholder="Search food, event or address..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="donation-filter">
              <FaFilter />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Requested">Requested</option>
                <option value="Collected">Collected</option>
                <option value="Expired">Expired</option>
              </select>
            </div>

            <div className="donation-filter">
              <FaUtensils />
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Cooked Food">Cooked Food</option>
                <option value="Raw Food">Raw Food</option>
                <option value="Packaged Food">Packaged Food</option>
                <option value="Bakery">Bakery</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loading-spinner"></div>
              <h3>Loading your donations</h3>
              <p>Please wait while we fetch your records.</p>
            </div>
          ) : filteredDonations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon-wrap">
                <FaUtensils />
              </div>
              <h3>
                {donations.length
                  ? 'No Matching Donations'
                  : 'Your Food Sharing Journey Starts Here'}
              </h3>
              <p>
                {donations.length
                  ? 'Try changing your search or filters.'
                  : 'Create your first donation and help someone enjoy a good meal.'}
              </p>

              {donations.length === 0 && (
                <button
                  className="create-donation-btn"
                  onClick={openCreateForm}
                >
                  <FaPlus /> Create Your First Donation
                </button>
              )}
            </div>
          ) : (
            <div className="donation-list">
              {filteredDonations.map(donation => {
                const ngo = donation.ngoRequest?.ngo
                const requestStatus = donation.ngoRequest?.requestStatus
                const hasRequest = Boolean(ngo)
                const editable = canManageDonation(donation)

                return (
                  <article className="donation-card" key={donation._id}>
                    <div className="donation-card-top">
                      <div className="donation-card-title">
                        <span className="donation-category">
                          <FaUtensils /> {donation.foodCategory}
                        </span>
                        <h3>{donation.foodName}</h3>
                        <p><FaCalendarAlt /> {donation.eventName}</p>
                      </div>

                      <span className={`status-badge ${donation.status?.toLowerCase()}`}>
                        {donation.status}
                      </span>
                    </div>

                    <div className="donation-details">
                      <span><FaBoxOpen /> {donation.quantity} {donation.quantityUnit}</span>
                      <span><FaMapMarkerAlt /> {donation.pickupAddress}</span>
                      <span><FaClock /> {formatDate(donation.pickupTime)}</span>
                    </div>

                    {donation.description && (
                      <p className="donation-description">
                        {donation.description}
                      </p>
                    )}

                    <div className="donation-card-actions">
                      <button
                        className="view-donation-btn"
                        onClick={() => setSelectedDonation(donation)}
                      >
                        <FaEye /> View Details
                      </button>

                      {editable && (
                        <>
                          <button
                            className="edit-donation-btn"
                            onClick={() => openEditForm(donation)}
                          >
                            <FaEdit /> Edit
                          </button>

                          <button
                            className="delete-donation-btn"
                            onClick={() => handleDelete(donation)}
                            disabled={actionId === donation._id}
                          >
                            <FaTrash />
                            {actionId === donation._id ? 'Deleting...' : 'Delete'}
                          </button>
                        </>
                      )}
                    </div>

                    {hasRequest && (
                      <div className="ngo-request-panel">
                        <div className="ngo-request-heading">
                          <div>
                            <span className="section-mini-label">NGO REQUEST</span>
                            <h3><FaUsers /> Request from {ngo.name}</h3>
                          </div>

                          <span className={`request-status-badge ${requestStatus?.toLowerCase()}`}>
                            {requestStatus}
                          </span>
                        </div>

                        <div className="ngo-contact-details">
                          {ngo.email && <span><FaEnvelope /> {ngo.email}</span>}
                          {ngo.phone && <span><FaPhone /> {ngo.phone}</span>}
                        </div>

                        {donation.ngoRequest?.requestMessage && (
                          <div className="ngo-message">
                            <strong>NGO Message</strong>
                            <p>{donation.ngoRequest.requestMessage}</p>
                          </div>
                        )}

                        {requestStatus === 'Pending' && (
                          <div className="request-actions">
                            <button
                              className="approve-request-btn"
                              disabled={actionId === donation._id}
                              onClick={() => handleRequestAction(donation._id, 'Approved')}
                            >
                              <FaCheckCircle />
                              {actionId === donation._id ? 'Processing...' : 'Approve Request'}
                            </button>

                            <button
                              className="reject-request-btn"
                              disabled={actionId === donation._id}
                              onClick={() => handleRequestAction(donation._id, 'Rejected')}
                            >
                              <FaTimes /> Reject Request
                            </button>
                          </div>
                        )}

                        {requestStatus === 'Approved' && (
                          <div className="approved-info">
                            <FaCheckCircle />
                            <span>Request approved. Waiting for food collection.</span>

                            <button
                              className="collected-btn"
                              disabled={actionId === donation._id}
                              onClick={() => handleCollected(donation._id)}
                            >
                              {actionId === donation._id ? 'Updating...' : 'Mark as Collected'}
                              <FaArrowRight />
                            </button>
                          </div>
                        )}

                        {requestStatus === 'Rejected' && (
                          <div className="rejected-info">
                            <FaTimes />
                            This NGO request was rejected. The donation is available again.
                          </div>
                        )}
                      </div>
                    )}

                    {!hasRequest && donation.status === 'Available' && (
                      <div className="no-request-info">
                        <FaHourglassHalf />
                        Waiting for an NGO to request this donation.
                      </div>
                    )}

                    {donation.status === 'Collected' && (
                      <div className="collected-info">
                        <FaCheckCircle />
                        Food donation successfully collected!
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <footer className="organizer-footer">
          <div className="footer-heart"><FaHeart /></div>
          <p>© 2026 EventFood. Reducing food waste, sharing hope.</p>
          <span>Made for a better tomorrow <FaLeaf /></span>
        </footer>
      </main>

      {selectedDonation && (
        <div
          className="donation-modal-overlay"
          onClick={() => setSelectedDonation(null)}
        >
          <div
            className="donation-detail-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-top-image">
              <div className="modal-image-overlay"></div>
              <button
                className="modal-close"
                onClick={() => setSelectedDonation(null)}
                aria-label="Close details"
              >
                <FaTimes />
              </button>
              <span><FaLeaf /> EVENTFOOD DONATION</span>
              <h2>{selectedDonation.foodName}</h2>
            </div>

            <div className="modal-details-content">
              <p><strong>Category:</strong> {selectedDonation.foodCategory}</p>
              <p><strong>Event:</strong> {selectedDonation.eventName}</p>
              <p>
                <strong>Quantity:</strong> {selectedDonation.quantity} {selectedDonation.quantityUnit}
              </p>
              <p><strong>Status:</strong> {selectedDonation.status}</p>
              <p><strong>Pickup address:</strong> {selectedDonation.pickupAddress}</p>
              <p><strong>Pickup time:</strong> {formatDate(selectedDonation.pickupTime)}</p>
              <p>
                <strong>Description:</strong>{' '}
                {selectedDonation.description || 'No description provided'}
              </p>
              <p><strong>Created:</strong> {formatDate(selectedDonation.createdAt)}</p>

              <button
                className="submit-donation-btn modal-done-btn"
                onClick={() => setSelectedDonation(null)}
              >
                <FaCheck /> Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrganizerDashboard
