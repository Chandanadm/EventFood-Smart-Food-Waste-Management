
import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaLeaf,
  FaUtensils,
  FaClipboardList,
  FaSignOutAlt,
  FaMapMarkerAlt,
  FaClock,
  FaSyncAlt,
  FaHandHoldingHeart,
  FaBell,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaHourglassHalf,
  FaTimesCircle,
  FaArrowRight,
  FaHeart,
  FaCalendarAlt,
  FaBoxOpen,
  FaUsers,
  FaChevronRight,
  FaInfoCircle,
  FaTimes,
  FaSortAmountDown,
  FaRoute,
  FaClipboardCheck
} from 'react-icons/fa'

import API from '../services/api'
import './NGODashboard.css'

function NGODashboard() {
  const navigate = useNavigate()

  const user = JSON.parse(
    localStorage.getItem('eventfood_user') || '{}'
  )

  const [activeTab, setActiveTab] = useState('available')
  const [donations, setDonations] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [requestingId, setRequestingId] = useState(null)

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [pickupDate, setPickupDate] = useState('')
  const [sortBy, setSortBy] = useState('earliest')

  // UI states
  const [showNotifications, setShowNotifications] = useState(false)
  const [selectedDonation, setSelectedDonation] = useState(null)

  const logout = () => {
    localStorage.removeItem('eventfood_token')
    localStorage.removeItem('eventfood_user')
    navigate('/login')
  }

  const fetchData = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const [donationResponse, requestResponse] = await Promise.all([
        API.get('/donations/available'),
        API.get('/donations/my-requests')
      ])

      setDonations(donationResponse.data.donations || [])
      setMyRequests(requestResponse.data.donations || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard data. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const requestFood = async (donationId) => {
    const confirmed = window.confirm(
      'Are you sure you want to request this food donation?'
    )

    if (!confirmed) return

    try {
      setRequestingId(donationId)
      setError('')
      setSuccess('')

      const response = await API.post(
        `/donations/${donationId}/request`,
        {
          requestMessage: 'We would like to collect this food donation.'
        }
      )

      setSuccess(
        response.data.message || 'Food request submitted successfully!'
      )

      setSelectedDonation(null)
      await fetchData()
      setActiveTab('requests')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit food request.'
      )
    } finally {
      setRequestingId(null)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Not available'
    }

    return parsedDate.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  const getLocalDate = (date) => {
    if (!date) return ''

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return ''
    }

    const year = parsedDate.getFullYear()
    const month = String(parsedDate.getMonth() + 1).padStart(2, '0')
    const day = String(parsedDate.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const availableCount = donations.length

  const pendingCount = myRequests.filter(
    item => item.ngoRequest?.requestStatus === 'Pending'
  ).length

  const approvedCount = myRequests.filter(
    item => item.ngoRequest?.requestStatus === 'Approved' &&
      item.status !== 'Collected'
  ).length

  const rejectedCount = myRequests.filter(
    item => item.ngoRequest?.requestStatus === 'Rejected'
  ).length

  const collectedCount = myRequests.filter(
    item => item.status === 'Collected'
  ).length

  const notificationItems = myRequests.filter(
    item =>
      item.ngoRequest?.requestStatus === 'Approved' ||
      item.ngoRequest?.requestStatus === 'Rejected' ||
      item.status === 'Collected'
  )

  const filteredDonations = useMemo(() => {
    let result = donations.filter((donation) => {
      const search = searchTerm.trim().toLowerCase()
      const location = locationFilter.trim().toLowerCase()

      const matchesSearch =
        !search ||
        donation.foodName?.toLowerCase().includes(search) ||
        donation.eventName?.toLowerCase().includes(search) ||
        donation.pickupAddress?.toLowerCase().includes(search) ||
        donation.organizer?.name?.toLowerCase().includes(search)

      const matchesLocation =
        !location ||
        donation.pickupAddress?.toLowerCase().includes(location)

      const matchesCategory =
        categoryFilter === 'All' ||
        donation.foodCategory === categoryFilter

      const matchesDate =
        !pickupDate ||
        getLocalDate(donation.pickupTime) === pickupDate

      return (
        matchesSearch &&
        matchesLocation &&
        matchesCategory &&
        matchesDate
      )
    })

    result = [...result].sort((a, b) => {
      const dateA = new Date(a.pickupTime).getTime()
      const dateB = new Date(b.pickupTime).getTime()

      if (sortBy === 'earliest') {
        return dateA - dateB
      }

      if (sortBy === 'latest') {
        return dateB - dateA
      }

      if (sortBy === 'quantity') {
        return Number(b.quantity || 0) - Number(a.quantity || 0)
      }

      return 0
    })

    return result
  }, [
    donations,
    searchTerm,
    locationFilter,
    categoryFilter,
    pickupDate,
    sortBy
  ])

  const clearFilters = () => {
    setSearchTerm('')
    setLocationFilter('')
    setCategoryFilter('All')
    setPickupDate('')
    setSortBy('earliest')
  }

  const hasActiveFilters =
    searchTerm ||
    locationFilter ||
    categoryFilter !== 'All' ||
    pickupDate

  const getCategoryImage = (category) => {
    const images = {
      'Cooked Food':
        'https://images.unsplash.com/photo-1547592180-85f173990554?w=900&auto=format&fit=crop&q=85',
      'Raw Food':
        'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900&auto=format&fit=crop&q=85',
      'Packaged Food':
        'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=900&auto=format&fit=crop&q=85',
      'Bakery':
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&auto=format&fit=crop&q=85'
    }

    return images[category] || images['Cooked Food']
  }

  const getStatusIcon = (status) => {
    if (status === 'Approved') return <FaCheckCircle />
    if (status === 'Rejected') return <FaTimesCircle />
    if (status === 'Collected') return <FaClipboardCheck />
    return <FaHourglassHalf />
  }

  const getRequestStatus = (item) => {
    if (item.status === 'Collected') return 'Collected'

    return item.ngoRequest?.requestStatus || 'Pending'
  }

  const getStatusMessage = (status) => {
    if (status === 'Pending') return 'Waiting for organizer approval'
    if (status === 'Approved') return 'Your request has been approved'
    if (status === 'Rejected') return 'Your request was not approved'
    if (status === 'Collected') return 'Food collection completed'

    return 'Request submitted'
  }

  const openAvailableTab = () => {
    setActiveTab('available')
    setShowNotifications(false)
  }

  const renderTrackingTimeline = (item) => {
    const status = getRequestStatus(item)
    const isRejected = status === 'Rejected'
    const isApproved = status === 'Approved' || status === 'Collected'
    const isCollected = status === 'Collected'

    return (
      <div className={`ngo-tracking ${isRejected ? 'tracking-rejected' : ''}`}>
        <div className="ngo-tracking-heading">
          <FaRoute />
          <strong>Pickup Progress</strong>
        </div>

        <div className="ngo-tracking-steps">
          <div className="ngo-tracking-step completed">
            <div className="ngo-tracking-circle">
              <FaCheckCircle />
            </div>
            <span>Requested</span>
          </div>

          <div className={`ngo-tracking-line ${isApproved ? 'completed' : ''}`} />

          <div className={`ngo-tracking-step ${
            isRejected ? 'rejected' : isApproved ? 'completed' : ''
          }`}>
            <div className="ngo-tracking-circle">
              {isRejected ? <FaTimesCircle /> : isApproved ? <FaCheckCircle /> : <FaHourglassHalf />}
            </div>
            <span>{isRejected ? 'Rejected' : 'Approved'}</span>
          </div>

          <div className={`ngo-tracking-line ${isCollected ? 'completed' : ''}`} />

          <div className={`ngo-tracking-step ${isCollected ? 'completed' : ''}`}>
            <div className="ngo-tracking-circle">
              {isCollected ? <FaCheckCircle /> : <FaBoxOpen />}
            </div>
            <span>Collected</span>
          </div>
        </div>

        <p className={`ngo-tracking-message ${
          isRejected ? 'rejected-message' : ''
        }`}>
          {getStatusMessage(status)}
        </p>
      </div>
    )
  }

  return (
    <div className="ngo-dashboard">

      {/* SIDEBAR */}
      <aside className="ngo-sidebar">

        <div className="ngo-brand">
          <div className="ngo-brand-icon">
            <FaLeaf />
          </div>
          <span>EventFood</span>
        </div>

        <div className="ngo-profile">
          <div className="ngo-profile-avatar">
            {(user.name || 'N').charAt(0).toUpperCase()}
          </div>
          <div>
            <h4>{user.name || 'NGO Partner'}</h4>
            <span>NGO Partner</span>
          </div>
        </div>

        <p className="ngo-menu-title">WORKSPACE</p>

        <button
          className={`ngo-nav-item ${activeTab === 'available' ? 'active' : ''}`}
          onClick={openAvailableTab}
        >
          <FaUtensils />
          <span>Available Food</span>
          <FaChevronRight className="ngo-nav-arrow" />
        </button>

        <button
          className={`ngo-nav-item ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('requests')
            setShowNotifications(false)
          }}
        >
          <FaClipboardList />
          <span>My Requests</span>
          {pendingCount > 0 && (
            <span className="ngo-nav-count">{pendingCount}</span>
          )}
        </button>

        <div className="ngo-sidebar-divider" />

        <button
          className="ngo-nav-item ngo-logout"
          onClick={logout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>

        <div className="ngo-sidebar-footer">
          <div className="ngo-footer-icon">
            <FaHandHoldingHeart />
          </div>
          <h4>Making an impact together</h4>
          <p>Every meal shared is a step towards a hunger-free community.</p>
          <span>❤️ Save Food. Share Hope.</span>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="ngo-main">

        {/* TOPBAR */}
        <header className="ngo-topbar">

          <div className="ngo-page-heading">
            <span className="ngo-eyebrow">NGO PARTNER PORTAL</span>
            <h2>
              {activeTab === 'available' ? 'Discover Food' : 'My Requests'}
            </h2>
            <p>Welcome back, {user.name || 'NGO Partner'}!</p>
          </div>

          <div className="ngo-topbar-actions">

            <div className="ngo-notification-wrap">
              <button
                className={`ngo-notification-btn ${
                  notificationItems.length > 0 ? 'has-notifications' : ''
                }`}
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                <FaBell />
                {notificationItems.length > 0 && (
                  <span className="ngo-notification-count">
                    {notificationItems.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="ngo-notification-dropdown">
                  <div className="ngo-notification-heading">
                    <div>
                      <h3>Notifications</h3>
                      <p>Your latest request updates</p>
                    </div>
                    <button
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      <FaTimes />
                    </button>
                  </div>

                  {notificationItems.length === 0 ? (
                    <div className="ngo-notification-empty">
                      <FaBell />
                      <p>No request updates yet.</p>
                    </div>
                  ) : (
                    notificationItems.slice(0, 5).map(item => {
                      const status = getRequestStatus(item)

                      return (
                        <button
                          className="ngo-notification-item"
                          key={item._id}
                          onClick={() => {
                            setActiveTab('requests')
                            setShowNotifications(false)
                          }}
                        >
                          <span className={`ngo-notification-icon ${
                            status === 'Approved' || status === 'Collected'
                              ? 'approved'
                              : 'rejected'
                          }`}>
                            {getStatusIcon(status)}
                          </span>
                          <span>
                            <strong>{item.foodName}</strong>
                            <small>
                              {status === 'Collected'
                                ? 'Food collection completed.'
                                : `Your request was ${status.toLowerCase()}.`}
                            </small>
                          </span>
                        </button>
                      )
                    })
                  )}

                  <button
                    className="ngo-notification-view"
                    onClick={() => {
                      setActiveTab('requests')
                      setShowNotifications(false)
                    }}
                  >
                    View my requests <FaArrowRight />
                  </button>
                </div>
              )}
            </div>

            <button
              className="ngo-refresh-btn"
              onClick={() => fetchData(true)}
              disabled={loading || refreshing}
            >
              <FaSyncAlt className={refreshing ? 'ngo-spin' : ''} />
              {refreshing ? 'Refreshing' : 'Refresh'}
            </button>

          </div>
        </header>

        {/* HERO BANNER */}
        <section className="ngo-welcome">

          <div className="ngo-welcome-content">
            <span className="ngo-hero-label">
              <FaHeart /> TOGETHER WE CAN MAKE A DIFFERENCE
            </span>

            <h1>
              Good Food Deserves
              <span> A Second Chance.</span>
            </h1>

            <p>
              Discover surplus food from events, connect with organizers,
              and bring nutritious meals to the people who need them most.
            </p>

            <button
              className="ngo-hero-btn"
              onClick={openAvailableTab}
            >
              Explore Available Food <FaArrowRight />
            </button>

            <div className="ngo-hero-trust">
              <FaCheckCircle />
              Helping communities
              <span>•</span>
              Reducing food waste
            </div>
          </div>

          <div className="ngo-hero-image">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&auto=format&fit=crop&q=90"
              alt="Freshly prepared food ready to be shared"
            />
            <div className="ngo-image-floating-card">
              <div><FaHandHoldingHeart /></div>
              <span>
                <strong>Share More</strong>
                <small>Waste Less</small>
              </span>
            </div>
          </div>

        </section>

        {/* STATISTICS */}
        <section className="ngo-stats">

          <div className="ngo-stat-card stat-green">
            <div className="ngo-stat-top">
              <div className="ngo-stat-icon"><FaUtensils /></div>
              <span className="ngo-stat-label">FOOD MARKETPLACE</span>
            </div>
            <p>Available Donations</p>
            <h2>{availableCount}</h2>
            <small>Currently available to request</small>
          </div>

          <div className="ngo-stat-card stat-orange">
            <div className="ngo-stat-top">
              <div className="ngo-stat-icon"><FaHourglassHalf /></div>
              <span className="ngo-stat-label">AWAITING RESPONSE</span>
            </div>
            <p>Pending Requests</p>
            <h2>{pendingCount}</h2>
            <small>Waiting for organizer approval</small>
          </div>

          <div className="ngo-stat-card stat-blue">
            <div className="ngo-stat-top">
              <div className="ngo-stat-icon"><FaCheckCircle /></div>
              <span className="ngo-stat-label">CONFIRMED</span>
            </div>
            <p>Approved Requests</p>
            <h2>{approvedCount}</h2>
            <small>Approved by event organizers</small>
          </div>

          <div className="ngo-stat-card stat-red">
            <div className="ngo-stat-top">
              <div className="ngo-stat-icon"><FaTimesCircle /></div>
              <span className="ngo-stat-label">REQUEST STATUS</span>
            </div>
            <p>Rejected Requests</p>
            <h2>{rejectedCount}</h2>
            <small>Requests not approved</small>
          </div>

          <div className="ngo-stat-card stat-green">
            <div className="ngo-stat-top">
              <div className="ngo-stat-icon"><FaClipboardCheck /></div>
              <span className="ngo-stat-label">SUCCESSFUL PICKUPS</span>
            </div>
            <p>Food Collected</p>
            <h2>{collectedCount}</h2>
            <small>Completed food collections</small>
          </div>

        </section>

        {/* IMPACT STRIP */}
        <section className="ngo-impact-strip">
          <div className="ngo-impact-symbol">
            <FaHandHoldingHeart />
          </div>
          <div>
            <h3>Small actions. Big impact.</h3>
            <p>
              Your organization helps turn surplus food into meaningful support
              for local communities.
            </p>
          </div>
          <div className="ngo-impact-decoration">
            <FaLeaf />
          </div>
        </section>

        {/* ALERTS */}
        {error && (
          <div className="ngo-alert ngo-alert-error">
            <FaInfoCircle />
            <span>{error}</span>
            <button onClick={() => setError('')}><FaTimes /></button>
          </div>
        )}

        {success && (
          <div className="ngo-alert ngo-alert-success">
            <FaCheckCircle />
            <span>{success}</span>
            <button onClick={() => setSuccess('')}><FaTimes /></button>
          </div>
        )}

        {/* MAIN SECTION */}
        <section className="ngo-content">

          <div className="ngo-section-heading">
            <div>
              <span className="ngo-section-kicker">YOUR FOOD NETWORK</span>
              <h2>
                {activeTab === 'available'
                  ? 'Explore Food Donations'
                  : 'Track Your Requests'}
              </h2>
              <p>
                {activeTab === 'available'
                  ? 'Find available surplus food shared by event organizers.'
                  : 'Stay updated on the status of your food requests.'}
              </p>
            </div>

            <div className="ngo-tab-switch">
              <button
                className={activeTab === 'available' ? 'selected' : ''}
                onClick={openAvailableTab}
              >
                <FaUtensils /> Available
              </button>
              <button
                className={activeTab === 'requests' ? 'selected' : ''}
                onClick={() => setActiveTab('requests')}
              >
                <FaClipboardList /> My Requests
              </button>
            </div>
          </div>

          {/* ADVANCED SEARCH AND FILTERS */}
          {activeTab === 'available' && (
            <div className="ngo-advanced-toolbar">

              <div className="ngo-toolbar">
                <div className="ngo-search-box">
                  <FaSearch />
                  <input
                    type="text"
                    placeholder="Search food, event or organizer..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button onClick={() => setSearchTerm('')}>
                      <FaTimes />
                    </button>
                  )}
                </div>

                <div className="ngo-filter-box">
                  <FaFilter />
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

              <div className="ngo-extra-filters">

                <div className="ngo-extra-filter">
                  <FaMapMarkerAlt />
                  <input
                    type="text"
                    placeholder="Filter by pickup location"
                    value={locationFilter}
                    onChange={e => setLocationFilter(e.target.value)}
                  />
                </div>

                <div className="ngo-extra-filter">
                  <FaCalendarAlt />
                  <input
                    type="date"
                    aria-label="Filter by pickup date"
                    value={pickupDate}
                    onChange={e => setPickupDate(e.target.value)}
                  />
                </div>

                <div className="ngo-extra-filter">
                  <FaSortAmountDown />
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                  >
                    <option value="earliest">Earliest Pickup</option>
                    <option value="latest">Latest Pickup</option>
                    <option value="quantity">Largest Quantity</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    className="ngo-clear-filters"
                    onClick={clearFilters}
                  >
                    <FaTimes /> Clear Filters
                  </button>
                )}

              </div>

              <div className="ngo-filter-summary">
                <span>
                  <FaSearch /> Showing <strong>{filteredDonations.length}</strong> of{' '}
                  <strong>{donations.length}</strong> donations
                </span>
                {hasActiveFilters && (
                  <span className="ngo-filter-active-label">
                    Filters applied
                  </span>
                )}
              </div>

            </div>
          )}

          {loading ? (
            <div className="ngo-loading">
              <div className="ngo-loader"></div>
              <h3>Preparing your dashboard</h3>
              <p>Loading the latest food donations...</p>
            </div>
          ) : activeTab === 'available' ? (

            filteredDonations.length === 0 ? (
              <div className="ngo-empty">
                <div className="ngo-empty-icon">
                  <FaUtensils />
                </div>
                <h3>
                  {donations.length === 0
                    ? 'No Available Donations'
                    : 'No Matching Donations'}
                </h3>
                <p>
                  {donations.length === 0
                    ? 'There are no available food donations right now. Please check again later.'
                    : 'Try changing your search, location or filter options.'}
                </p>
                <button onClick={clearFilters}>
                  Clear Filters
                </button>
              </div>
            ) : (

              <div className="ngo-donation-grid">
                {filteredDonations.map((donation, index) => (
                  <article
                    className="ngo-donation-card"
                    key={donation._id}
                    style={{ animationDelay: `${index * 0.08}s` }}
                  >

                    <div className="ngo-card-image">
                      <img
                        src={getCategoryImage(donation.foodCategory)}
                        alt={donation.foodCategory || 'Food donation'}
                        loading="lazy"
                      />
                      <span className="ngo-image-category">
                        {donation.foodCategory}
                      </span>
                      <span className="ngo-available-badge">
                        <span></span> Available
                      </span>
                    </div>

                    <div className="ngo-card-body">

                      <div className="ngo-card-title-row">
                        <div>
                          <span className="ngo-card-overline">FOOD DONATION</span>
                          <h3>{donation.foodName}</h3>
                        </div>
                        <div className="ngo-card-food-icon">
                          <FaUtensils />
                        </div>
                      </div>

                      <p className="ngo-event-name">
                        <FaCalendarAlt />
                        {donation.eventName || 'Community Event'}
                      </p>

                      <div className="ngo-food-details">

                        <div>
                          <span className="ngo-detail-icon"><FaBoxOpen /></span>
                          <span>
                            <small>QUANTITY</small>
                            <strong>
                              {donation.quantity} {donation.quantityUnit}
                            </strong>
                          </span>
                        </div>

                        <div>
                          <span className="ngo-detail-icon"><FaMapMarkerAlt /></span>
                          <span>
                            <small>PICKUP LOCATION</small>
                            <strong>{donation.pickupAddress}</strong>
                          </span>
                        </div>

                        <div>
                          <span className="ngo-detail-icon"><FaClock /></span>
                          <span>
                            <small>PICKUP TIME</small>
                            <strong>{formatDate(donation.pickupTime)}</strong>
                          </span>
                        </div>

                      </div>

                      {donation.description && (
                        <p className="ngo-description">
                          {donation.description}
                        </p>
                      )}

                      <div className="ngo-organizer">
                        <div className="ngo-organizer-avatar">
                          {(donation.organizer?.name || 'O')
                            .charAt(0).toUpperCase()}
                        </div>
                        <span>
                          <small>SHARED BY</small>
                          <strong>
                            {donation.organizer?.name || 'Event Organizer'}
                          </strong>
                        </span>
                      </div>

                      <div className="ngo-card-actions">
                        <button
                          className="ngo-details-btn"
                          onClick={() => setSelectedDonation(donation)}
                        >
                          View Details
                        </button>

                        <button
                          className="ngo-request-btn"
                          onClick={() => requestFood(donation._id)}
                          disabled={requestingId === donation._id}
                        >
                          {requestingId === donation._id ? (
                            <>
                              <FaSyncAlt className="ngo-spin" />
                              Requesting...
                            </>
                          ) : (
                            <>
                              <FaHandHoldingHeart />
                              Request Food
                            </>
                          )}
                        </button>
                      </div>

                    </div>
                  </article>
                ))}
              </div>
            )

          ) : (

            myRequests.length === 0 ? (
              <div className="ngo-empty">
                <div className="ngo-empty-icon">
                  <FaClipboardList />
                </div>
                <h3>No Requests Yet</h3>
                <p>
                  Browse available donations and request food.
                  Your requests and their status will appear here.
                </p>
                <button onClick={openAvailableTab}>
                  Explore Donations <FaArrowRight />
                </button>
              </div>
            ) : (

              <div className="ngo-request-list">
                {myRequests.map((item, index) => {
                  const status = getRequestStatus(item)

                  return (
                    <article
                      className="ngo-request-card"
                      key={item._id}
                      style={{ animationDelay: `${index * 0.07}s` }}
                    >

                      <div className="ngo-request-image">
                        <img
                          src={getCategoryImage(item.foodCategory)}
                          alt={item.foodCategory || 'Requested food'}
                        />
                      </div>

                      <div className="ngo-request-info">
                        <span className="ngo-request-category">
                          {item.foodCategory}
                        </span>
                        <h3>{item.foodName}</h3>

                        <p className="ngo-request-event">
                          <FaCalendarAlt /> {item.eventName}
                        </p>

                        <div className="ngo-request-meta">
                          <span>
                            <FaBoxOpen />
                            {item.quantity} {item.quantityUnit}
                          </span>
                          <span>
                            <FaMapMarkerAlt />
                            {item.pickupAddress}
                          </span>
                          <span>
                            <FaClock />
                            {formatDate(item.pickupTime)}
                          </span>
                        </div>

                        <p className="ngo-request-organizer">
                          Organizer: {item.organizer?.name || 'Event Organizer'}
                        </p>

                        <small className="ngo-request-date">
                          Requested on: {formatDate(item.ngoRequest?.requestedAt)}
                        </small>

                        {/* PICKUP TRACKING */}
                        {renderTrackingTimeline(item)}
                      </div>

                      <div className="ngo-request-status-area">
                        <span className={`ngo-status ${status.toLowerCase()}`}>
                          {getStatusIcon(status)}
                          {status}
                        </span>

                        <span className="ngo-status-caption">
                          {getStatusMessage(status)}
                        </span>
                      </div>

                    </article>
                  )
                })}
              </div>
            )

          )}

        </section>

        {/* FOOTER */}
        <footer className="ngo-footer">
          <div>
            <FaLeaf />
            <strong>EventFood</strong>
            <span> | Save Food. Share Hope.</span>
          </div>
          <p>Making every meal count <FaHeart /></p>
        </footer>

      </main>

      {/* DONATION DETAILS MODAL */}
      {selectedDonation && (
        <div
          className="ngo-modal-overlay"
          onClick={() => setSelectedDonation(null)}
        >
          <div
            className="ngo-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="ngo-modal-close"
              onClick={() => setSelectedDonation(null)}
              aria-label="Close details"
            >
              <FaTimes />
            </button>

            <img
              className="ngo-modal-image"
              src={getCategoryImage(selectedDonation.foodCategory)}
              alt={selectedDonation.foodCategory}
            />

            <div className="ngo-modal-content">
              <span className="ngo-category-label">
                {selectedDonation.foodCategory}
              </span>

              <h2>{selectedDonation.foodName}</h2>

              <p>
                {selectedDonation.description ||
                  'No additional description provided.'}
              </p>

              <div className="ngo-modal-detail">
                <FaCalendarAlt />
                <span>Event: {selectedDonation.eventName || 'Community Event'}</span>
              </div>

              <div className="ngo-modal-detail">
                <FaBoxOpen />
                <span>
                  Quantity: {selectedDonation.quantity} {selectedDonation.quantityUnit}
                </span>
              </div>

              <div className="ngo-modal-detail">
                <FaMapMarkerAlt />
                <span>Pickup: {selectedDonation.pickupAddress}</span>
              </div>

              <div className="ngo-modal-detail">
                <FaClock />
                <span>Pickup time: {formatDate(selectedDonation.pickupTime)}</span>
              </div>

              <div className="ngo-modal-detail">
                <FaUsers />
                <span>
                  Organizer: {selectedDonation.organizer?.name || 'Event Organizer'}
                </span>
              </div>

              <div className="ngo-modal-availability">
                <FaCheckCircle />
                Available for NGO requests
              </div>

              <button
                className="ngo-request-btn ngo-modal-request"
                onClick={() => requestFood(selectedDonation._id)}
                disabled={requestingId === selectedDonation._id}
              >
                {requestingId === selectedDonation._id ? (
                  <>
                    <FaSyncAlt className="ngo-spin" />
                    Requesting...
                  </>
                ) : (
                  <>
                    <FaHandHoldingHeart /> Request This Food
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default NGODashboard
