# Phase 1: Project Plan & Architecture

## 📐 Folder Structure

```
jobtrackr/
│
├── server/                    # Backend (Node.js + Express)
│   ├── config/               # Database connection, constants
│   ├── controllers/          # Request handlers (business logic)
│   ├── middleware/           # Auth, error handling, validation
│   ├── models/              # Mongoose schemas (User, Application)
│   ├── routes/              # API endpoints
│   ├── utils/               # Helper functions (JWT, etc.)
│   ├── tests/               # Jest + Supertest tests
│   ├── .env.example         # Environment variables template
│   ├── package.json         # Backend dependencies
│   └── server.js            # Entry point
│
├── client/                   # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page-level components (Dashboard, Login, etc.)
│   │   ├── context/         # Auth context for global state
│   │   ├── services/        # API calls (axios instance)
│   │   ├── utils/           # Helper functions
│   │   └── assets/          # Images, styles
│   ├── package.json         # Frontend dependencies
│   └── vite.config.js       # Vite configuration
│
├── .gitignore
└── README.md
```

## 🗄️ Data Models

### User Model
```javascript
{
  _id: ObjectId,
  name: String (required, max 50 chars),
  email: String (required, unique, validated),
  password: String (required, hashed with bcrypt, min 6 chars),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Key Decisions:**
- `select: false` on password means it won't be returned in queries unless explicitly requested
- Email validation with regex pattern
- Password auto-hashed before save using Mongoose middleware
- `comparePassword` method for login verification

### Application Model
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref to User, indexed),
  company: String (required, max 100 chars),
  role: String (required, max 100 chars),
  jobLink: String (optional, max 500 chars),
  location: String (optional, max 100 chars),
  salary: String (optional, max 50 chars),
  status: Enum ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'],
  appliedDate: Date (nullable),
  interviewDate: Date (nullable),
  notes: String (optional, max 1000 chars),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

**Key Decisions:**
- `userId` creates 1-to-many relationship (one user, many applications)
- Status is enum to prevent invalid values
- Dates are nullable (not every job has an applied/interview date yet)
- Salary is String (allows "$50k-70k" or "€60,000" flexibility)
- Multiple indexes for common query patterns:
  - `userId + status` for filtering by status
  - `userId + appliedDate` for sorting
  - `userId + interviewDate` for upcoming interviews

## 🔐 Security & Best Practices

1. **Environment Variables**: Sensitive data (JWT secret, DB URI) stored in .env, never committed
2. **Password Hashing**: bcrypt with 10 salt rounds (industry standard)
3. **JWT**: Tokens for stateless authentication, 7-day expiry
4. **Indexes**: Speed up database queries for user-specific data
5. **Validation**: Schema-level validation + will add API-level validation in Phase 3
6. **CORS**: Only allow requests from frontend URL
7. **Rate Limiting**: Prevent brute force attacks on auth routes

## 📦 Dependencies Explained

### Backend
- **express**: Web framework for routing and middleware
- **mongoose**: MongoDB ODM (Object Document Mapper) with schema validation
- **bcryptjs**: Password hashing (pure JS, no native dependencies)
- **jsonwebtoken**: Create and verify JWT tokens
- **express-validator**: Validate and sanitize request data
- **helmet**: Sets security-related HTTP headers
- **cors**: Enable cross-origin requests from React app
- **express-rate-limit**: Limit repeated requests (brute force protection)
- **dotenv**: Load environment variables from .env file

### Frontend (will set up in Phase 4)
- **react**: UI library
- **react-router-dom**: Client-side routing
- **axios**: HTTP client for API calls
- **react-toastify**: Toast notifications
- **tailwindcss**: Utility-first CSS framework

### Testing
- **jest**: Testing framework
- **supertest**: HTTP assertions for API testing
- **mongodb-memory-server**: In-memory MongoDB for isolated tests
- **@testing-library/react**: React component testing
- **vitest**: Vite-native test runner

## 🎯 API Structure (Preview)

```
/api/v1/auth
  POST /register    - Create new user
  POST /login       - Authenticate & get token
  GET  /me          - Get current user (protected)

/api/v1/applications
  GET    /          - Get all user's applications (with filters, search, sort)
  POST   /          - Create new application
  GET    /:id       - Get single application
  PUT    /:id       - Update application
  DELETE /:id       - Delete application
  GET    /stats     - Get dashboard statistics
  GET    /upcoming  - Get upcoming interviews (next 7 days)
```

## ✅ Phase 1 Complete

**What was built:**
1. ✅ Complete folder structure for backend and frontend
2. ✅ User model with password hashing and validation
3. ✅ Application model with proper relationships and indexes
4. ✅ Database configuration module
5. ✅ Environment variable template
6. ✅ Package.json files with all required dependencies
7. ✅ Project documentation

**Next steps:** Phase 2 will implement authentication (register, login) with middleware and error handling.
