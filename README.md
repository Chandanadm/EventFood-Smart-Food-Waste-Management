# 🍃 EventFood – Smart Event Food Waste Management System

\<p align="center">
&#x20; \<b>Good Food. Greater Purpose.\</b>
&#x20; \<br />
&#x20; A smarter way to reduce food waste and share surplus food with people in need.
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Project-Full%20Stack-green](https://img.shields.io/badge/Project-Full%20Stack-green)" />
&#x20; \<img src="[https://img.shields.io/badge/Frontend-React-blue](https://img.shields.io/badge/Frontend-React-blue)" />
&#x20; \<img src="[https://img.shields.io/badge/Backend-Node.js-brightgreen](https://img.shields.io/badge/Backend-Node.js-brightgreen)" />
&#x20; \<img src="[https://img.shields.io/badge/Database-MongoDB-darkgreen](https://img.shields.io/badge/Database-MongoDB-darkgreen)" />
\</p>

---

## 📌 About the Project

**EventFood** is a full-stack web application designed to reduce food wastage during events, functions, weddings, celebrations and other gatherings.

Large quantities of food are often left unused after events, while many people struggle to access nutritious meals. EventFood helps bridge this gap by connecting event organizers who have surplus food with NGOs that can collect and distribute it to people in need.

The platform provides a centralized system to manage food donations, NGO requests, approvals and collection activities.

## 🎯 Objectives

- Reduce food wastage during events and functions.
- Connect event organizers with NGOs.
- Encourage responsible food donation and redistribution.
- Simplify surplus food donation management.
- Track donation requests and collection status.
- Promote sustainability and social responsibility.

## ✨ Key Features

### 👤 1. User Authentication

- Secure registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Separate dashboards for each user role.

### 🏢 2. Event Organizer Dashboard

- Create surplus food donations.
- Add food name, category, quantity and event details.
- Provide pickup location and pickup time.
- Edit and delete eligible donations.
- View NGO requests.
- Approve or reject donation requests.
- Mark approved donations as collected.
- Search and filter donations.
- View donation statistics.

### 🤝 3. NGO Dashboard

- Browse available food donations.
- View food and event information.
- Search and filter available donations.
- Request food donations.
- Track request status.
- View approved, pending and completed requests.
- View donation details.

### 🛡️ 4. Admin Dashboard

- Monitor platform activities.
- View total users and donations.
- Manage organizer and NGO accounts.
- Activate or deactivate user accounts.
- Monitor donation records.
- View donation statistics and analytics.
- Track food collection activities.

### 📊 5. Analytics and Monitoring

- User distribution analytics.
- Donation status statistics.
- Food collection activity.
- Donation and request tracking.

## 🔄 How It Works

1. An event organizer registers and logs in.
2. The organizer adds surplus food details.
3. NGOs browse the available food donations.
4. An NGO submits a request for a donation.
5. The organizer reviews and approves or rejects the request.
6. The NGO coordinates food pickup.
7. The organizer marks the donation as collected.
8. The admin monitors the overall platform activity.

## 🛠️ Technology Stack

| Category                    | Technologies                    |
| --------------------------- | ------------------------------- |
| Frontend                    | React.js, JavaScript, HTML, CSS |
| UI Libraries                | Bootstrap, React Icons          |
| Backend                     | Node.js, Express.js             |
| Database                    | MongoDB, Mongoose               |
| Authentication              | JSON Web Token (JWT)            |
| Password Security           | bcryptjs                        |
| API Communication           | Axios                           |
| Development Tools           | VS Code, Git, GitHub            |
| Frontend Development Server | Vite                            |

## 🏗️ Project Architecture

```text
EventFood/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── OrganizerDashboard.jsx
│   │   │   ├── NGODashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── ...
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

*Note: The structure above represents the main project organization. Individual filenames may vary as the project evolves.*

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Community Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Chandanadm/EventFood-Smart-Food-Waste-Management.git
```

### 2. Navigate to the Project

```bash
cd EventFood
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventfood
JWT_SECRET=your_long_random_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

### 5. Access the Application

Open your browser and visit:

`http://localhost:5173`

Make sure MongoDB is running before starting the backend.

## 🔐 Security

- Passwords are hashed before storing them.
- JWT authentication protects private API routes.
- Role-based authorization restricts access to dashboards and operations.
- Environment variables are used for database configuration and secret keys.
- Sensitive environment files are excluded from Git using `.gitignore`.

**Important:** Never upload your actual `.env` file or share private credentials.

## 🌱 Social Impact

EventFood aims to create a positive social impact by:

- Reducing unnecessary food waste.
- Supporting NGOs and charitable organizations.
- Encouraging food redistribution.
- Promoting environmental sustainability.
- Building a community-driven food-sharing ecosystem.

## 🚀 Future Enhancements

- Real-time notifications for donation requests and approvals.
- Google Maps integration for pickup locations.
- Automated pickup coordination.
- Food donation expiry alerts.
- Email and SMS notifications.
- Advanced analytics and impact reports.
- Food safety and donation verification.
- Mobile application integration.

## 👩‍💻 Developer

**Chandana D M**

GitHub: [@Chandanadm](https://github.com/Chandanadm)

Project Repository: [EventFood – Smart Event Food Waste Management](https://github.com/Chandanadm/EventFood-Smart-Food-Waste-Management)

---

\<p align="center">   \<b>🌍 Don't Waste Food. Share Happiness.\</b>   \<br />   \<i>Every meal shared makes a difference.\</i> \</p>
