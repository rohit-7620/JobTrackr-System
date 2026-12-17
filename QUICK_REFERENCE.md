# JobTrackr Quick Reference Guide

## 🚀 Quick Start Commands

```bash
# Start MongoDB (Windows local)
net start MongoDB

# Backend (Terminal 1)
cd server
npm run dev

# Frontend (Terminal 2)
cd client
npm run dev

# Run Tests
cd server
npm test
```

## 🔗 Important URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **MongoDB (local)**: mongodb://localhost:27017/jobtrackr

## 📂 Project Structure Summary

```
jobtrackr/
├── server/              # Backend (Express + MongoDB)
│   ├── controllers/     # Request handlers
│   ├── models/          # Database schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth, validation, errors
│   └── tests/           # Jest tests
│
└── client/              # Frontend (React + Vite)
    ├── src/
    │   ├── pages/       # Route pages
    │   ├── components/  # Reusable UI
    │   ├── context/     # Global state
    │   └── services/    # API calls
    └── dist/            # Production build
```

## 🔐 API Endpoints

### Authentication
```
POST   /api/v1/auth/register  - Register new user
POST   /api/v1/auth/login     - Login user
GET    /api/v1/auth/me        - Get current user (protected)
```

### Applications
```
GET    /api/v1/applications              - Get all applications
POST   /api/v1/applications              - Create application
GET    /api/v1/applications/:id          - Get single application
PUT    /api/v1/applications/:id          - Update application
DELETE /api/v1/applications/:id          - Delete application
GET    /api/v1/applications/stats        - Dashboard stats
GET    /api/v1/applications/upcoming     - Upcoming interviews
```

## 🧪 Test User Credentials

For testing, you can use:
- **Email**: test@example.com
- **Password**: test123

(Create this user during first run)

## 📊 Application Statuses

1. **Wishlist** - Interested but not applied yet
2. **Applied** - Application submitted
3. **Interview** - Interview scheduled/completed
4. **Offer** - Received job offer
5. **Rejected** - Application rejected

## 🛠️ Common Tasks

### Add New Application
1. Go to Dashboard or Applications page
2. Click "Add Application"
3. Fill required fields (Company, Role)
4. Submit

### Edit Application
1. Find application card
2. Click "Edit"
3. Modify fields
4. Click "Update Application"

### Search Applications
1. Go to Applications page
2. Type in search box (searches company and role)
3. Results filter in real-time

### Filter by Status
1. Go to Applications page
2. Select status from dropdown
3. View filtered results

### View Upcoming Interviews
1. Go to Dashboard
2. See "Upcoming Interviews" section
3. Shows interviews in next 7 days

## 🔧 Troubleshooting Quick Fixes

### Backend won't start
```bash
# Check MongoDB is running
net start MongoDB

# Verify .env file exists
dir server\.env

# Reinstall dependencies
cd server
rmdir /s /q node_modules
npm install
```

### Frontend won't start
```bash
# Reinstall dependencies
cd client
rmdir /s /q node_modules
npm install

# Clear cache
npm cache clean --force
```

### Can't login
- Check backend is running (http://localhost:5000/health)
- Check browser console for errors (F12)
- Verify CORS is configured correctly
- Clear browser cache and localStorage

### CORS Error
1. Check `server/.env` has `CLIENT_URL=http://localhost:5173`
2. Restart backend server
3. Clear browser cache

## 📦 npm Scripts

### Backend (server/)
```bash
npm start       # Production server
npm run dev     # Development with nodemon
npm test        # Run all tests
npm test:ci     # Run tests with coverage
```

### Frontend (client/)
```bash
npm run dev     # Development server
npm run build   # Production build
npm run preview # Preview production build
npm test        # Run Vitest tests
npm run lint    # Run ESLint
```

## 🔑 Environment Variables

### Backend (server/.env)
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/jobtrackr
JWT_SECRET=<your-secret-key>
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (client/.env)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

## 🐛 Debug Mode

### Backend Logging
Add to controllers:
```javascript
console.log('Request body:', req.body);
console.log('User:', req.user);
```

### Frontend Logging
Add to components:
```javascript
console.log('State:', state);
console.log('API Response:', response.data);
```

### MongoDB Queries
Use MongoDB Compass:
1. Connect to `mongodb://localhost:27017`
2. Select `jobtrackr` database
3. View `users` and `applications` collections

## 📸 Taking Screenshots

For README, capture:
1. **Login Page** - http://localhost:5173/login
2. **Dashboard** - After logging in
3. **Applications List** - With several applications
4. **Add/Edit Modal** - Modal form open
5. **Mobile View** - Use DevTools responsive mode

## ✅ Pre-Submission Checklist

- [ ] All tests passing
- [ ] No console errors
- [ ] README.md complete
- [ ] CODE0_USAGE_DOCUMENTATION.md detailed
- [ ] Screenshots added
- [ ] .env files NOT in git
- [ ] Code commented
- [ ] Repository public

## 📚 Key Files to Review

| File | Purpose |
|------|---------|
| `README.md` | Project overview, setup, features |
| `CODE0_USAGE_DOCUMENTATION.md` | AI usage details |
| `ARCHITECTURE.md` | System design |
| `SETUP_GUIDE.md` | Detailed setup instructions |
| `TESTING_CHECKLIST.md` | Complete testing guide |
| `server/models/User.js` | User schema with auth |
| `server/models/Application.js` | Application schema |
| `server/controllers/authController.js` | Auth logic |
| `server/controllers/applicationController.js` | CRUD logic |
| `client/src/context/AuthContext.jsx` | Global auth state |
| `client/src/pages/Dashboard.jsx` | Main dashboard |
| `client/src/pages/Applications.jsx` | Applications CRUD |

## 🎯 Assessment Focus Areas

1. **Technical Skills (25%)**: MERN stack implementation
2. **Code Quality (20%)**: Clean, maintainable code
3. **Problem Solving (15%)**: Architecture decisions
4. **AI Usage (15%)**: Code0 documentation
5. **Functionality (10%)**: Working application
6. **Documentation (10%)**: Clear README
7. **Understanding (5%)**: Explain implementation

## 💡 Pro Tips

1. **Before Demo**: Clear database and create fresh sample data
2. **During Demo**: Have both terminals visible
3. **Explain**: Mention Code0 helped but you verified everything
4. **Show Tests**: Run `npm test` to show test coverage
5. **Highlight**: Point out security features (password hashing, JWT)

## 🔗 Useful Links

- [MongoDB Docs](https://www.mongodb.com/docs/)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [React Docs](https://react.dev/)
- [Vite Guide](https://vitejs.dev/guide/)
- [JWT.io](https://jwt.io/) - Decode tokens
- [Postman](https://www.postman.com/) - API testing

---

**Quick Start**: Run `npm run dev` in both server and client folders, then open http://localhost:5173
