
import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaLeaf,
  FaUsers,
  FaUserTie,
  FaHandsHelping,
  FaUtensils,
  FaCheckCircle,
  FaClock,
  FaClipboardList,
  FaSignOutAlt,
  FaSyncAlt,
  FaChartLine,
  FaUserCheck,
  FaUserSlash,
  FaSearch,
  FaFilter,
  FaEye,
  FaTimes,
  FaDownload,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaBoxOpen,
  FaEnvelope,
  FaPhone,
  FaArrowRight,
  FaSeedling,
  FaHeart,
  FaHandHoldingHeart,
  FaChevronRight
} from 'react-icons/fa'

import API from '../services/api'
import './AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState({})
  const [users, setUsers] = useState([])
  const [donations, setDonations] = useState([])

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [activeTab, setActiveTab] = useState('overview')
  const [updatingUserId, setUpdatingUserId] = useState(null)

  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('All')
  const [userStatusFilter, setUserStatusFilter] = useState('All')

  const [donationSearch, setDonationSearch] = useState('')
  const [donationStatusFilter, setDonationStatusFilter] = useState('All')
  const [donationCategoryFilter, setDonationCategoryFilter] = useState('All')

  const [selectedUser, setSelectedUser] = useState(null)
  const [selectedDonation, setSelectedDonation] = useState(null)

  const admin = JSON.parse(
    localStorage.getItem('eventfood_user') || '{}'
  )

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const [statsResponse, usersResponse, donationsResponse] =
        await Promise.all([
          API.get('/admin/stats'),
          API.get('/admin/users'),
          API.get('/admin/donations')
        ])

      setStats(statsResponse.data || {})

      setUsers(
        Array.isArray(usersResponse.data.users)
          ? usersResponse.data.users
          : []
      )

      setDonations(
        Array.isArray(donationsResponse.data.donations)
          ? donationsResponse.data.donations
          : []
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load admin dashboard. Please try again.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('eventfood_token')
    localStorage.removeItem('eventfood_user')
    navigate('/login')
  }

  const handleToggleUserStatus = async (user) => {
    const currentlyActive = user.isActive !== false
    const newStatus = !currentlyActive
    const action = newStatus ? 'activate' : 'deactivate'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`
    )

    if (!confirmed) return

    try {
      setUpdatingUserId(user._id)
      setError('')
      setSuccess('')

      const response = await API.patch(
        `/admin/users/${user._id}/status`,
        { isActive: newStatus }
      )

      setUsers(previousUsers =>
        previousUsers.map(item =>
          item._id === user._id
            ? {
                ...item,
                isActive: response.data.user.isActive
              }
            : item
        )
      )

      if (selectedUser?._id === user._id) {
        setSelectedUser(previous => ({
          ...previous,
          isActive: response.data.user.isActive
        }))
      }

      setSuccess(response.data.message || `Account ${action}d successfully.`)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Unable to ${action} this account. Please try again.`
      )
    } finally {
      setUpdatingUserId(null)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatDateTime = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  const getInitial = (name) => {
    return (name || 'U').charAt(0).toUpperCase()
  }

  const getFoodImage = (category) => {
    const images = {
      'Cooked Food':
        'https://images.unsplash.com/photo-1547592180-85f173990554?w=700&auto=format&fit=crop&q=85',
      'Raw Food':
        'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop&q=85',
      'Packaged Food':
        'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=700&auto=format&fit=crop&q=85',
      'Bakery':
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=85'
    }

    return images[category] || images['Cooked Food']
  }

  // USER FILTERING

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const search = userSearch.toLowerCase()

      const matchesSearch =
        user.name?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.phone?.toLowerCase().includes(search)

      const matchesRole =
        userRoleFilter === 'All' ||
        user.role === userRoleFilter.toLowerCase()

      const matchesStatus =
        userStatusFilter === 'All' ||
        (userStatusFilter === 'Active'
          ? user.isActive !== false
          : user.isActive === false)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, userSearch, userRoleFilter, userStatusFilter])

  // DONATION FILTERING

  const filteredDonations = useMemo(() => {
    return donations.filter(donation => {
      const search = donationSearch.toLowerCase()

      const matchesSearch =
        donation.foodName?.toLowerCase().includes(search) ||
        donation.eventName?.toLowerCase().includes(search) ||
        donation.pickupAddress?.toLowerCase().includes(search) ||
        donation.organizer?.name?.toLowerCase().includes(search) ||
        donation.ngoRequest?.ngo?.name?.toLowerCase().includes(search)

      const matchesStatus =
        donationStatusFilter === 'All' ||
        donation.status === donationStatusFilter

      const matchesCategory =
        donationCategoryFilter === 'All' ||
        donation.foodCategory === donationCategoryFilter

      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [
    donations,
    donationSearch,
    donationStatusFilter,
    donationCategoryFilter
  ])

  // USER ANALYTICS

  const userDistribution = [
    {
      label: 'Organizers',
      value: Number(stats.totalOrganizers || 0),
      color: '#4387dc'
    },
    {
      label: 'NGOs',
      value: Number(stats.totalNGOs || 0),
      color: '#e9a34b'
    },
    {
      label: 'Admins',
      value: users.filter(user => user.role === 'admin').length,
      color: '#9674d1'
    }
  ]

  const totalRoleUsers = userDistribution.reduce(
    (sum, item) => sum + item.value,
    0
  )

  let chartPosition = 0

  const userChartGradient = totalRoleUsers > 0
    ? `conic-gradient(${userDistribution.map(item => {
        const start = chartPosition
        const percentage = (item.value / totalRoleUsers) * 100
        chartPosition += percentage

        return `${item.color} ${start}% ${chartPosition}%`
      }).join(', ')})`
    : '#e8eee9'

  // DONATION ANALYTICS

  const donationStatuses = [
    { label: 'Available', color: '#36a66b' },
    { label: 'Requested', color: '#e6a23c' },
    { label: 'Collected', color: '#4387dc' },
    { label: 'Expired', color: '#d96b72' }
  ].map(item => ({
    ...item,
    value: donations.filter(
      donation =>
        String(donation.status || '').toLowerCase() ===
        item.label.toLowerCase()
    ).length
  }))

  const totalDonations = donations.length

  const collectedCount = donations.filter(
    donation =>
      String(donation.status || '').toLowerCase() === 'collected'
  ).length

  const collectionPercentage = totalDonations > 0
    ? Math.round((collectedCount / totalDonations) * 100)
    : 0

  const activeUsers = users.filter(user => user.isActive !== false).length
  const inactiveUsers = users.filter(user => user.isActive === false).length

  // CSV EXPORT

  const exportCSV = (rows, filename) => {
    if (!rows.length) {
      setError('There are no records available to export.')
      return
    }

    const headers = Object.keys(rows[0])

    const escapeCSV = value => {
      const text = String(value ?? '').replace(/"/g, '""')
      return `"${text}"`
    }

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map(row =>
        headers.map(header => escapeCSV(row[header])).join(',')
      )
    ].join('\n')

    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    link.click()

    URL.revokeObjectURL(url)
    setSuccess(`${filename} downloaded successfully.`)
  }

  const exportUsers = () => {
    const rows = filteredUsers.map(user => ({
      Name: user.name,
      Email: user.email,
      Phone: user.phone || 'N/A',
      Role: user.role,
      Status: user.isActive === false ? 'Inactive' : 'Active',
      Joined: formatDate(user.createdAt)
    }))

    exportCSV(rows, 'EventFood_Users.csv')
  }

  const exportDonations = () => {
    const rows = filteredDonations.map(donation => ({
      Food: donation.foodName,
      Category: donation.foodCategory,
      Quantity: `${donation.quantity} ${donation.quantityUnit}`,
      Event: donation.eventName || 'N/A',
      Organizer: donation.organizer?.name || 'N/A',
      NGO: donation.ngoRequest?.ngo?.name || 'Not assigned',
      Status: donation.status || 'N/A',
      PickupAddress: donation.pickupAddress || 'N/A',
      PickupTime: formatDateTime(donation.pickupTime)
    }))

    exportCSV(rows, 'EventFood_Donations.csv')
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers ?? users.length,
      icon: <FaUsers />,
      color: 'blue',
      note: 'Registered accounts'
    },
    {
      title: 'Organizers',
      value: stats.totalOrganizers ?? 0,
      icon: <FaUserTie />,
      color: 'purple',
      note: 'Food contributors'
    },
    {
      title: 'NGO Partners',
      value: stats.totalNGOs ?? 0,
      icon: <FaHandsHelping />,
      color: 'orange',
      note: 'Community partners'
    },
    {
      title: 'Total Donations',
      value: stats.totalDonations ?? donations.length,
      icon: <FaUtensils />,
      color: 'green',
      note: 'Food donation records'
    },
    {
      title: 'Available Food',
      value: stats.availableDonations ?? 0,
      icon: <FaClipboardList />,
      color: 'teal',
      note: 'Ready to be requested'
    },
    {
      title: 'Pending Requests',
      value: stats.pendingRequests ?? 0,
      icon: <FaClock />,
      color: 'yellow',
      note: 'Awaiting organizer response'
    },
    {
      title: 'Approved Requests',
      value: stats.approvedRequests ?? 0,
      icon: <FaCheckCircle />,
      color: 'indigo',
      note: 'Confirmed requests'
    },
    {
      title: 'Completed Collections',
      value: stats.completedCollections ?? collectedCount,
      icon: <FaChartLine />,
      color: 'pink',
      note: 'Successfully collected'
    }
  ]

  const renderUsersTable = (showActions = false) => (
    <div className="admin-table-container">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
            <th>Joined</th>
            <th>Details</th>
            {showActions && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {(showActions ? filteredUsers : users.slice(0, 5)).map(user => {
            const isActive = user.isActive !== false
            const isAdmin = user.role === 'admin'

            return (
              <tr key={user._id}>
                <td>
                  <div className="admin-table-user">
                    <span className={`admin-user-avatar ${user.role}`}>
                      {getInitial(user.name)}
                    </span>
                    <strong>{user.name}</strong>
                  </div>
                </td>

                <td>{user.email}</td>
                <td>{user.phone || 'N/A'}</td>

                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role}
                  </span>
                </td>

                <td>
                  <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
                    <span className="status-dot"></span>
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>

                <td>{formatDate(user.createdAt)}</td>

                <td>
                  <button
                    className="admin-view-button"
                    onClick={() => setSelectedUser(user)}
                    title="View user details"
                  >
                    <FaEye />
                  </button>
                </td>

                {showActions && (
                  <td>
                    {isAdmin ? (
                      <span className="admin-protected-label">
                        Protected
                      </span>
                    ) : (
                      <button
                        className={`user-status-button ${isActive ? 'deactivate' : 'activate'}`}
                        onClick={() => handleToggleUserStatus(user)}
                        disabled={updatingUserId === user._id}
                      >
                        {updatingUserId === user._id ? (
                          'Updating...'
                        ) : isActive ? (
                          <>
                            <FaUserSlash /> Deactivate
                          </>
                        ) : (
                          <>
                            <FaUserCheck /> Activate
                          </>
                        )}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            )
          })}

          {filteredUsers.length === 0 && showActions && (
            <tr>
              <td colSpan="8" className="admin-empty">
                No users match your search or filters.
              </td>
            </tr>
          )}

          {users.length === 0 && !showActions && (
            <tr>
              <td colSpan="7" className="admin-empty">
                No registered users found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )

  const renderDonationsTable = () => (
    <div className="admin-table-container">
      <table className="admin-table admin-donation-table">
        <thead>
          <tr>
            <th>Food Donation</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Organizer</th>
            <th>NGO Partner</th>
            <th>Status</th>
            <th>Pickup Date</th>
            <th>Details</th>
          </tr>
        </thead>

        <tbody>
          {filteredDonations.map(donation => (
            <tr key={donation._id}>
              <td>
                <div className="admin-food-table-cell">
                  <img
                    src={getFoodImage(donation.foodCategory)}
                    alt={donation.foodCategory}
                  />
                  <strong>{donation.foodName}</strong>
                </div>
              </td>

              <td>{donation.foodCategory}</td>

              <td>
                {donation.quantity} {donation.quantityUnit}
              </td>

              <td>{donation.organizer?.name || 'N/A'}</td>

              <td>{donation.ngoRequest?.ngo?.name || 'Not assigned'}</td>

              <td>
                <span className={`status-badge ${String(donation.status || '').toLowerCase()}`}>
                  <span className="status-dot"></span>
                  {donation.status || 'N/A'}
                </span>
              </td>

              <td>{formatDate(donation.pickupTime)}</td>

              <td>
                <button
                  className="admin-view-button"
                  onClick={() => setSelectedDonation(donation)}
                  title="View donation details"
                >
                  <FaEye />
                </button>
              </td>
            </tr>
          ))}

          {filteredDonations.length === 0 && (
            <tr>
              <td colSpan="8" className="admin-empty">
                No donations match your search or filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon"><FaLeaf /></span>
          <h2>Event<span>Food</span></h2>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">
            {getInitial(admin.name || 'Admin')}
          </div>
          <div>
            <h4>{admin.name || 'Administrator'}</h4>
            <p>System Administrator</p>
          </div>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <button
          className={`admin-menu-item ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <FaChartLine />
          <span>Dashboard</span>
          <FaChevronRight className="admin-menu-arrow" />
        </button>

        <button
          className={`admin-menu-item ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <FaUsers />
          <span>Manage Users</span>
          <FaChevronRight className="admin-menu-arrow" />
        </button>

        <button
          className={`admin-menu-item ${activeTab === 'donations' ? 'active' : ''}`}
          onClick={() => setActiveTab('donations')}
        >
          <FaUtensils />
          <span>All Donations</span>
          <FaChevronRight className="admin-menu-arrow" />
        </button>

        <div className="admin-sidebar-impact">
          <div className="admin-sidebar-impact-icon">
            <FaHandHoldingHeart />
          </div>
          <h4>Food is meant to be shared.</h4>
          <p>Every donation can make a difference in someone's life.</p>
          <span>Save Food. Share Hope.</span>
        </div>

        <div className="admin-sidebar-bottom">
          <button className="admin-logout" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="admin-main">

        <header className="admin-topbar">
          <div>
            <span className="admin-topbar-kicker">EVENTFOOD MANAGEMENT</span>
            <h1>
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'users' && 'Manage Users'}
              {activeTab === 'donations' && 'Food Donations'}
            </h1>
            <p>Monitor your platform and manage its activities.</p>
          </div>

          <div className="admin-topbar-actions">
            <span className="admin-live-indicator">
              <span></span> Platform Overview
            </span>

            <button
              className="admin-refresh"
              onClick={() => fetchDashboardData(true)}
              disabled={loading || refreshing}
            >
              <FaSyncAlt className={refreshing ? 'admin-spin' : ''} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-alert admin-alert-error">
            <span>{error}</span>
            <button onClick={() => setError('')}><FaTimes /></button>
          </div>
        )}

        {success && (
          <div className="admin-alert admin-alert-success">
            <span>{success}</span>
            <button onClick={() => setSuccess('')}><FaTimes /></button>
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner"></div>
            <h3>Preparing your workspace</h3>
            <p>Fetching the latest platform information...</p>
          </div>
        ) : (
          <>
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="admin-page-content">

                <section className="admin-welcome">
                  <div className="admin-welcome-content">
                    <span className="admin-welcome-label">
                      <FaSeedling /> YOUR PLATFORM AT A GLANCE
                    </span>
                    <h2>Hello, {admin.name || 'Admin'}!</h2>
                    <p>
                      Welcome to your EventFood control centre. Keep track of
                      food donations, community partners and platform activity.
                    </p>

                    <div className="admin-welcome-actions">
                      <button onClick={() => setActiveTab('users')}>
                        Manage Users <FaArrowRight />
                      </button>
                      <button onClick={() => setActiveTab('donations')}>
                        View Donations
                      </button>
                    </div>
                  </div>

                  <div className="admin-welcome-visual">
                    <img
                      src="https://images.unsplash.com/photo-1547592180-85f173990554?w=900&auto=format&fit=crop&q=90"
                      alt="Fresh food prepared for sharing"
                    />
                    <div className="admin-welcome-floating">
                      <FaHeart />
                      <span>
                        <strong>Share More</strong>
                        <small>Waste Less</small>
                      </span>
                    </div>
                  </div>
                  <div className="admin-welcome-decoration"></div>
                </section>

                <div className="admin-section-heading">
                  <div>
                    <span className="admin-section-kicker">LIVE DATABASE</span>
                    <h2>Platform Statistics</h2>
                    <p>A snapshot of your EventFood platform.</p>
                  </div>
                </div>

                <section className="admin-stats-grid">
                  {statCards.map((card, index) => (
                    <article
                      className="admin-stat-card"
                      key={card.title}
                      style={{ animationDelay: `${index * 0.06}s` }}
                    >
                      <div className={`admin-stat-icon ${card.color}`}>
                        {card.icon}
                      </div>
                      <div className="admin-stat-info">
                        <p>{card.title}</p>
                        <h3>{card.value}</h3>
                        <small>{card.note}</small>
                      </div>
                    </article>
                  ))}
                </section>

                <div className="admin-section-heading admin-analytics-heading">
                  <div>
                    <span className="admin-section-kicker">DATA INSIGHTS</span>
                    <h2>Platform Analytics</h2>
                    <p>Understand how your platform is performing.</p>
                  </div>
                </div>

                <section className="admin-analytics-grid">

                  <article className="admin-analytics-card">
                    <div className="admin-card-heading">
                      <div>
                        <h3>User Distribution</h3>
                        <p>Registered accounts by role</p>
                      </div>
                      <span className="admin-card-heading-icon"><FaUsers /></span>
                    </div>

                    <div className="admin-donut-layout">
                      <div
                        className="admin-donut-chart"
                        style={{ background: userChartGradient }}
                      >
                        <div className="admin-donut-center">
                          <strong>{totalRoleUsers}</strong>
                          <span>Accounts</span>
                        </div>
                      </div>

                      <div className="admin-chart-legend">
                        {userDistribution.map(item => (
                          <div className="admin-legend-item" key={item.label}>
                            <span
                              className="admin-legend-dot"
                              style={{ background: item.color }}
                            ></span>
                            <span>{item.label}</span>
                            <strong>{item.value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>

                  <article className="admin-analytics-card">
                    <div className="admin-card-heading">
                      <div>
                        <h3>Donation Status</h3>
                        <p>Current donation distribution</p>
                      </div>
                      <span className="admin-card-heading-icon"><FaUtensils /></span>
                    </div>

                    <div className="admin-status-chart">
                      {donationStatuses.map(item => {
                        const percentage = totalDonations > 0
                          ? (item.value / totalDonations) * 100
                          : 0

                        return (
                          <div className="admin-bar-item" key={item.label}>
                            <div className="admin-bar-label">
                              <span>{item.label}</span>
                              <strong>{item.value}</strong>
                            </div>
                            <div className="admin-bar-track">
                              <div
                                className="admin-bar-fill"
                                style={{
                                  width: `${percentage}%`,
                                  background: item.color
                                }}
                              ></div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="admin-chart-total">
                      Total donation records
                      <strong>{totalDonations}</strong>
                    </div>
                  </article>

                  <article className="admin-analytics-card admin-collection-card">
                    <div className="admin-card-heading">
                      <div>
                        <h3>Food Collection Performance</h3>
                        <p>Donations successfully collected by NGOs</p>
                      </div>
                      <span className="admin-card-heading-icon"><FaHandHoldingHeart /></span>
                    </div>

                    <div className="admin-collection-content">
                      <div
                        className="admin-collection-circle"
                        style={{
                          background: `conic-gradient(#319b65 ${collectionPercentage}%, #e9eee9 ${collectionPercentage}% 100%)`
                        }}
                      >
                        <div className="admin-collection-circle-inner">
                          <strong>{collectionPercentage}%</strong>
                          <span>Collected</span>
                        </div>
                      </div>

                      <div className="admin-collection-details">
                        <div>
                          <span className="admin-mini-icon green"><FaCheckCircle /></span>
                          <strong>{collectedCount}</strong>
                          <small>Completed collections</small>
                        </div>
                        <div>
                          <span className="admin-mini-icon orange"><FaClock /></span>
                          <strong>{totalDonations - collectedCount}</strong>
                          <small>Other donation records</small>
                        </div>
                        <div>
                          <span className="admin-mini-icon blue"><FaUsers /></span>
                          <strong>{activeUsers}</strong>
                          <small>Active user accounts</small>
                        </div>
                      </div>
                    </div>
                  </article>
                </section>

                {/* PLATFORM HEALTH */}
                <section className="admin-health-section">
                  <div className="admin-section-heading">
                    <div>
                      <span className="admin-section-kicker">ACCOUNT OVERVIEW</span>
                      <h2>Platform Activity</h2>
                      <p>A quick look at account and donation activity.</p>
                    </div>
                  </div>

                  <div className="admin-health-grid">
                    <div className="admin-health-card">
                      <div className="admin-health-icon green"><FaUserCheck /></div>
                      <div>
                        <strong>{activeUsers}</strong>
                        <span>Active Accounts</span>
                      </div>
                    </div>
                    <div className="admin-health-card">
                      <div className="admin-health-icon red"><FaUserSlash /></div>
                      <div>
                        <strong>{inactiveUsers}</strong>
                        <span>Inactive Accounts</span>
                      </div>
                    </div>
                    <div className="admin-health-card">
                      <div className="admin-health-icon orange"><FaClock /></div>
                      <div>
                        <strong>{stats.pendingRequests ?? 0}</strong>
                        <span>Pending Requests</span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* RECENT USERS */}
                <div className="admin-section-heading admin-lower-heading">
                  <div>
                    <span className="admin-section-kicker">COMMUNITY</span>
                    <h2>Recently Registered Users</h2>
                    <p>Latest accounts on the EventFood platform.</p>
                  </div>
                  <button onClick={() => setActiveTab('users')}>
                    View All Users <FaArrowRight />
                  </button>
                </div>

                {renderUsersTable(false)}

                <div className="admin-quick-links">
                  <button onClick={() => setActiveTab('users')}>
                    <span className="admin-quick-icon"><FaUsers /></span>
                    <span>
                      <strong>Manage Users</strong>
                      <small>View and manage platform accounts</small>
                    </span>
                    <FaChevronRight />
                  </button>
                  <button onClick={() => setActiveTab('donations')}>
                    <span className="admin-quick-icon"><FaUtensils /></span>
                    <span>
                      <strong>Manage Donations</strong>
                      <small>Explore all food donation records</small>
                    </span>
                    <FaChevronRight />
                  </button>
                </div>
              </div>
            )}

            {/* USERS */}
            {activeTab === 'users' && (
              <div className="admin-page-content">
                <section className="admin-page-banner">
                  <div>
                    <span>ACCOUNT MANAGEMENT</span>
                    <h2>People make the platform.</h2>
                    <p>Review accounts and manage access for your community partners.</p>
                  </div>
                  <div className="admin-page-banner-icon"><FaUsers /></div>
                </section>

                <div className="admin-user-summary">
                  <div><strong>{users.length}</strong><span>Total Users</span></div>
                  <div><strong>{activeUsers}</strong><span>Active Accounts</span></div>
                  <div><strong>{inactiveUsers}</strong><span>Inactive Accounts</span></div>
                </div>

                <div className="admin-section-heading admin-table-heading">
                  <div>
                    <h2>Registered Platform Users</h2>
                    <p>{filteredUsers.length} matching account(s)</p>
                  </div>
                  <button className="admin-export-button" onClick={exportUsers}>
                    <FaDownload /> Export CSV
                  </button>
                </div>

                <div className="admin-filter-toolbar">
                  <div className="admin-search-field">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder="Search name, email or phone..."
                      value={userSearch}
                      onChange={e => setUserSearch(e.target.value)}
                    />
                    {userSearch && (
                      <button onClick={() => setUserSearch('')}><FaTimes /></button>
                    )}
                  </div>

                  <div className="admin-select-field">
                    <FaFilter />
                    <select
                      value={userRoleFilter}
                      onChange={e => setUserRoleFilter(e.target.value)}
                    >
                      <option value="All">All Roles</option>
                      <option value="Organizer">Organizer</option>
                      <option value="Ngo">NGO</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  <div className="admin-select-field">
                    <FaUserCheck />
                    <select
                      value={userStatusFilter}
                      onChange={e => setUserStatusFilter(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {renderUsersTable(true)}
              </div>
            )}

            {/* DONATIONS */}
            {activeTab === 'donations' && (
              <div className="admin-page-content">
                <section className="admin-page-banner donation-banner">
                  <div>
                    <span>FOOD DONATION MANAGEMENT</span>
                    <h2>Every donation counts.</h2>
                    <p>Monitor shared food, pickup arrangements and collection progress.</p>
                  </div>
                  <div className="admin-page-banner-icon"><FaUtensils /></div>
                </section>

                <div className="admin-donation-summary">
                  <div><strong>{donations.length}</strong><span>Total Donations</span></div>
                  <div><strong>{donationStatuses.find(item => item.label === 'Available')?.value || 0}</strong><span>Available</span></div>
                  <div><strong>{donationStatuses.find(item => item.label === 'Requested')?.value || 0}</strong><span>Requested</span></div>
                  <div><strong>{collectedCount}</strong><span>Collected</span></div>
                </div>

                <div className="admin-section-heading admin-table-heading">
                  <div>
                    <h2>All Food Donations</h2>
                    <p>{filteredDonations.length} matching donation record(s)</p>
                  </div>
                  <button className="admin-export-button" onClick={exportDonations}>
                    <FaDownload /> Export CSV
                  </button>
                </div>

                <div className="admin-filter-toolbar">
                  <div className="admin-search-field">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder="Search food, event, organizer or location..."
                      value={donationSearch}
                      onChange={e => setDonationSearch(e.target.value)}
                    />
                    {donationSearch && (
                      <button onClick={() => setDonationSearch('')}><FaTimes /></button>
                    )}
                  </div>

                  <div className="admin-select-field">
                    <FaFilter />
                    <select
                      value={donationStatusFilter}
                      onChange={e => setDonationStatusFilter(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="Available">Available</option>
                      <option value="Requested">Requested</option>
                      <option value="Collected">Collected</option>
                      <option value="Expired">Expired</option>
                    </select>
                  </div>

                  <div className="admin-select-field">
                    <FaUtensils />
                    <select
                      value={donationCategoryFilter}
                      onChange={e => setDonationCategoryFilter(e.target.value)}
                    >
                      <option value="All">All Categories</option>
                      <option value="Cooked Food">Cooked Food</option>
                      <option value="Raw Food">Raw Food</option>
                      <option value="Packaged Food">Packaged Food</option>
                      <option value="Bakery">Bakery</option>
                    </select>
                  </div>
                </div>

                {renderDonationsTable()}
              </div>
            )}
          </>
        )}

        <footer className="admin-footer">
          <div><FaLeaf /> <strong>EventFood</strong> — Save Food. Share Hope.</div>
          <p>© 2026 EventFood. Admin Control Panel.</p>
        </footer>
      </main>

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div className="admin-modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="admin-details-modal" onClick={e => e.stopPropagation()}>
            <button className="admin-modal-close" onClick={() => setSelectedUser(null)}>
              <FaTimes />
            </button>

            <div className="admin-modal-cover user-cover">
              <div className="admin-modal-avatar">
                {getInitial(selectedUser.name)}
              </div>
            </div>

            <div className="admin-modal-body">
              <span className="admin-modal-kicker">USER PROFILE</span>
              <h2>{selectedUser.name}</h2>
              <span className={`role-badge ${selectedUser.role}`}>
                {selectedUser.role}
              </span>

              <div className="admin-modal-information">
                <div><FaEnvelope /><span><small>Email Address</small><strong>{selectedUser.email}</strong></span></div>
                <div><FaPhone /><span><small>Phone Number</small><strong>{selectedUser.phone || 'Not provided'}</strong></span></div>
                <div><FaCalendarAlt /><span><small>Registration Date</small><strong>{formatDate(selectedUser.createdAt)}</strong></span></div>
                <div><FaCheckCircle /><span><small>Account Status</small><strong>{selectedUser.isActive === false ? 'Inactive' : 'Active'}</strong></span></div>
              </div>

              {selectedUser.role !== 'admin' && (
                <button
                  className={`admin-modal-action ${selectedUser.isActive === false ? 'activate' : 'deactivate'}`}
                  onClick={() => handleToggleUserStatus(selectedUser)}
                  disabled={updatingUserId === selectedUser._id}
                >
                  {selectedUser.isActive === false
                    ? <><FaUserCheck /> Activate Account</>
                    : <><FaUserSlash /> Deactivate Account</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DONATION DETAILS MODAL */}
      {selectedDonation && (
        <div className="admin-modal-overlay" onClick={() => setSelectedDonation(null)}>
          <div className="admin-details-modal donation-details-modal" onClick={e => e.stopPropagation()}>
            <button className="admin-modal-close" onClick={() => setSelectedDonation(null)}>
              <FaTimes />
            </button>

            <img
              className="admin-donation-modal-image"
              src={getFoodImage(selectedDonation.foodCategory)}
              alt={selectedDonation.foodCategory}
            />

            <div className="admin-modal-body">
              <span className="admin-modal-kicker">DONATION DETAILS</span>
              <h2>{selectedDonation.foodName}</h2>
              <span className={`status-badge ${String(selectedDonation.status || '').toLowerCase()}`}>
                {selectedDonation.status}
              </span>

              <div className="admin-modal-information">
                <div><FaUtensils /><span><small>Food Category</small><strong>{selectedDonation.foodCategory}</strong></span></div>
                <div><FaBoxOpen /><span><small>Quantity</small><strong>{selectedDonation.quantity} {selectedDonation.quantityUnit}</strong></span></div>
                <div><FaCalendarAlt /><span><small>Event</small><strong>{selectedDonation.eventName || 'N/A'}</strong></span></div>
                <div><FaMapMarkerAlt /><span><small>Pickup Address</small><strong>{selectedDonation.pickupAddress || 'N/A'}</strong></span></div>
                <div><FaClock /><span><small>Pickup Time</small><strong>{formatDateTime(selectedDonation.pickupTime)}</strong></span></div>
                <div><FaUserTie /><span><small>Organizer</small><strong>{selectedDonation.organizer?.name || 'N/A'}</strong></span></div>
                <div><FaHandsHelping /><span><small>NGO Partner</small><strong>{selectedDonation.ngoRequest?.ngo?.name || 'Not assigned'}</strong></span></div>
              </div>

              {selectedDonation.description && (
                <div className="admin-donation-description">
                  <strong>Description</strong>
                  <p>{selectedDonation.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default AdminDashboard
