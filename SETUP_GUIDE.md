# JobTrackr Setup Guide

This guide will help you set up and run the JobTrackr application from scratch.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Detailed Setup](#detailed-setup)
4. [Troubleshooting](#troubleshooting)
5. [Testing Guide](#testing-guide)

## Prerequisites

### Required Software

1. **Node.js (v18+)**
   - Download: https://nodejs.org/
   - Verify installation:
     ```bash
     node --version
     npm --version
     ```

2. **MongoDB**
   
   **Option A: Local MongoDB**
   - Windows: https://www.mongodb.com/try/download/community
   - After installation, start MongoDB:
     ```bash
     net start MongoDB
     ```

   **Option B: MongoDB Atlas (Recommended for beginners)**
   - Sign up: https://www.mongodb.com/cloud/atlas/register
   - Create a free cluster (M0)
   - Get your connection string

3. **Git**
   - Download: https://git-scm.com/
   - Verify: `git --version`

## Quick Start

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd jobtrackr

# 2. Install backend dependencies
cd server
npm install

# 3. Install frontend dependencies
cd ../client
npm install

# 4. Configure environment (see below)

# 5. Start MongoDB (if using local)
net start MongoDB

# 6. Start backend (from server directory)
cd server
npm run dev

# 7. Start frontend (new terminal, from client directory)
cd client
npm run dev

# 8. Open browser
# Navigate to http://localhost:5173
```

## Detailed Setup

### Step 1: Backend Configuration

1. Navigate to `server/` folder
2. Create `.env` file (copy from `.env.example`):

```env
NODE_ENV=development
PORT=5000

# MongoDB Connection
# Local:
MONGO_URI=mongodb://localhost:27017/jobtrackr

# Or Atlas (replace with your credentials):
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/jobtrackr

# JWT Configuration
JWT_SECRET=your_super_secret_key_min_32_characters_long_12345
JWT_EXPIRE=7d

# Frontend URL
CLIENT_URL=http://localhost:5173
```

3. Install dependencies:
```bash
cd server
npm install
```

4. Start the server:
```bash
npm run dev
```

You should see:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

### Step 2: Frontend Configuration

1. Navigate to `client/` folder
2. Create `.env` file:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

3. Install dependencies:
```bash
cd client
npm install
```

4. Start the development server:
```bash
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Step 3: Verify Installation

1. Open browser: `http://localhost:5173`
2. You should see the login page
3. Click "Sign up" to create an account
4. Test registration with:
   - Name: Test User
   - Email: test@example.com
   - Password: test123

## Troubleshooting

### Backend Issues

#### "Cannot connect to MongoDB"

**Cause**: MongoDB is not running or connection string is wrong

**Solutions**:
- **Local MongoDB**: Ensure service is running
  ```bash
  # Windows
  net start MongoDB
  
  # Check if running
  tasklist /fi "imagename eq mongod.exe"
  ```

- **MongoDB Atlas**:
  - Check connection string is correct
  - Verify IP address is whitelisted (use 0.0.0.0/0 for testing)
  - Ensure database user is created

#### "JWT_SECRET is not defined"

**Cause**: `.env` file is missing or not loaded

**Solution**:
- Create `server/.env` file
- Ensure `JWT_SECRET` is set
- Restart the server

#### "Port 5000 already in use"

**Cause**: Another application is using port 5000

**Solution**:
- Change port in `server/.env`:
  ```env
  PORT=5001
  ```
- Update `client/.env`:
  ```env
  VITE_API_URL=http://localhost:5001/api/v1
  ```

### Frontend Issues

#### "Network Error" when logging in

**Causes**:
1. Backend is not running
2. CORS issue
3. Wrong API URL

**Solutions**:
- Ensure backend is running on port 5000
- Check `client/.env` has correct `VITE_API_URL`
- Check browser console for specific error
- Restart both servers

#### Blank page / White screen

**Cause**: JavaScript error or build issue

**Solution**:
- Open browser console (F12)
- Look for error messages
- Try clearing browser cache
- Restart dev server

#### Tailwind styles not working

**Cause**: Build issue or config error

**Solution**:
```bash
cd client
rm -rf node_modules
npm install
npm run dev
```

## Testing Guide

### Manual Testing Workflow

1. **Registration**
   - Go to http://localhost:5173
   - Click "Sign up"
   - Enter name, email, password
   - Should redirect to dashboard

2. **Dashboard**
   - Should see stats (all zeros initially)
   - Should see "No upcoming interviews" message

3. **Add Application**
   - Click "Add New Application"
   - Fill required fields (Company, Role)
   - Click "Add Application"
   - Should see success toast

4. **View Applications**
   - Click "Applications" in navbar
   - Should see your added application
   - Try search, filters, and sorting

5. **Edit Application**
   - Click "Edit" on an application
   - Change some fields
   - Click "Update Application"
   - Verify changes are saved

6. **Delete Application**
   - Click "Delete" on an application
   - Confirm deletion
   - Application should be removed

7. **Logout & Login**
   - Click "Logout"
   - Should redirect to login
   - Login with same credentials
   - Your applications should still be there

### Automated Backend Tests

```bash
cd server
npm test
```

Expected output:
```
 PASS  tests/auth.test.js
 PASS  tests/application.test.js

Test Suites: 2 passed, 2 total
Tests:       20 passed, 20 total
```

### API Testing with Postman

1. **Register User**
   ```
   POST http://localhost:5000/api/v1/auth/register
   Body (JSON):
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "test123"
   }
   ```

2. **Login**
   ```
   POST http://localhost:5000/api/v1/auth/login
   Body (JSON):
   {
     "email": "john@example.com",
     "password": "test123"
   }
   
   Response: Copy the "token" value
   ```

3. **Create Application** (use token from login)
   ```
   POST http://localhost:5000/api/v1/applications
   Headers:
   Authorization: Bearer <your-token>
   
   Body (JSON):
   {
     "company": "Google",
     "role": "Software Engineer",
     "status": "Wishlist"
   }
   ```

## Environment Variables Reference

### Backend (`server/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` or `production` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | See examples above |
| `JWT_SECRET` | Secret key for JWT (min 32 chars) | Random string |
| `JWT_EXPIRE` | JWT expiration time | `7d`, `30d`, `1h` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend (`client/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

## Production Deployment Notes

When deploying to production (Heroku, Vercel, etc.):

1. **Backend**:
   - Set `NODE_ENV=production`
   - Use strong `JWT_SECRET` (generate random 64-char string)
   - Use MongoDB Atlas (not local MongoDB)
   - Set `CLIENT_URL` to your frontend domain

2. **Frontend**:
   - Set `VITE_API_URL` to your backend domain
   - Run `npm run build` to create production build
   - Serve `dist/` folder

## Need Help?

- Check the main README.md for architecture details
- Review ARCHITECTURE.md for technical design
- Look at code comments for implementation details
- Open an issue on GitHub

## Next Steps

After successful setup:
1. ✅ Register a test account
2. ✅ Add 5-10 sample job applications
3. ✅ Test all CRUD operations
4. ✅ Try search and filters
5. ✅ Set interview dates and check upcoming interviews
6. ✅ Run automated tests: `npm test`

---

**Happy job tracking! 🎉**
