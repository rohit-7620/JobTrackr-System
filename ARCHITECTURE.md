# JobTrackr System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT                               │
│                     (React + Vite)                           │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Login   │  │Dashboard │  │Application│  │ Profile  │   │
│  │  Page    │  │  Page    │  │   Page    │  │  Page    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│        │              │              │              │        │
│        └──────────────┴──────────────┴──────────────┘        │
│                           │                                   │
│                      Auth Context                             │
│                           │                                   │
│                      API Service (axios)                      │
│                           │                                   │
└───────────────────────────┼───────────────────────────────────┘
                            │
                    HTTP/JSON (REST API)
                            │
┌───────────────────────────┼───────────────────────────────────┐
│                           │                                   │
│                      CORS Middleware                          │
│                           │                                   │
│                    Rate Limiter (Auth)                        │
│                           │                                   │
│  ┌────────────────────────▼─────────────────────────┐        │
│  │             EXPRESS ROUTER                       │        │
│  │                                                   │        │
│  │  /api/v1/auth          /api/v1/applications     │        │
│  │  ├─ POST /register     ├─ GET /                 │        │
│  │  ├─ POST /login        ├─ POST /                │        │
│  │  └─ GET /me            ├─ GET /:id              │        │
│  │                        ├─ PUT /:id              │        │
│  │                        ├─ DELETE /:id           │        │
│  │                        ├─ GET /stats            │        │
│  │                        └─ GET /upcoming         │        │
│  └────────────────────────┬─────────────────────────┘        │
│                           │                                   │
│  ┌────────────────────────▼─────────────────────────┐        │
│  │          MIDDLEWARE LAYER                        │        │
│  │  • Request Validation (express-validator)        │        │
│  │  • Auth Middleware (JWT verification)            │        │
│  │  • Error Handler (centralized)                   │        │
│  └────────────────────────┬─────────────────────────┘        │
│                           │                                   │
│  ┌────────────────────────▼─────────────────────────┐        │
│  │           CONTROLLERS                            │        │
│  │  • authController (register, login, getMe)       │        │
│  │  • applicationController (CRUD, stats)           │        │
│  └────────────────────────┬─────────────────────────┘        │
│                           │                                   │
│  ┌────────────────────────▼─────────────────────────┐        │
│  │             MODELS (Mongoose)                    │        │
│  │  • User Model (password hashing)                 │        │
│  │  • Application Model                             │        │
│  └────────────────────────┬─────────────────────────┘        │
│                           │                                   │
└───────────────────────────┼───────────────────────────────────┘
                    SERVER (Node.js + Express)
                            │
                            ▼
                    ┌───────────────┐
                    │   MongoDB     │
                    │               │
                    │  • users      │
                    │  • applications│
                    └───────────────┘
```

## 🔄 Request Flow Example: Creating a Job Application

```
1. USER ACTION
   └─> User fills form and clicks "Add Application"

2. FRONTEND (React)
   └─> Component calls API service
       └─> axios.post('/api/v1/applications', data, {
             headers: { Authorization: `Bearer ${token}` }
           })

3. BACKEND (Express)
   └─> Request hits server.js
       └─> CORS middleware validates origin
           └─> Router matches POST /api/v1/applications
               └─> Auth middleware verifies JWT token
                   └─> Validation middleware checks required fields
                       └─> applicationController.createApplication()
                           └─> Application.create({ userId, ...data })
                               └─> MongoDB saves document
                                   └─> Returns saved application
                                       └─> JSON response sent back

4. FRONTEND (React)
   └─> axios receives response
       └─> Component updates state
           └─> UI re-renders with new application
               └─> Toast notification: "Application added!"
```

## 🔐 Authentication Flow

```
REGISTRATION
┌─────────┐      ┌─────────┐      ┌──────────┐      ┌─────────┐
│ User    │─────▶│ React   │─────▶│ Express  │─────▶│ MongoDB │
│ submits │      │ sends   │      │ hashes   │      │ stores  │
│ form    │      │ POST    │      │ password │      │ user    │
└─────────┘      └─────────┘      └──────────┘      └─────────┘
                                        │
                                        ▼
                                   JWT created
                                        │
                                        ▼
                       ┌────────────────────────────┐
                       │ Token sent to React        │
                       │ Stored in localStorage    │
                       └────────────────────────────┘

LOGIN
┌─────────┐      ┌─────────┐      ┌──────────┐      ┌─────────┐
│ User    │─────▶│ React   │─────▶│ Express  │─────▶│ MongoDB │
│ enters  │      │ sends   │      │ finds    │      │ returns │
│ email/  │      │ POST    │      │ user &   │      │ user +  │
│ pwd     │      │         │      │ compares │      │ password│
└─────────┘      └─────────┘      │ password │      └─────────┘
                                   └──────────┘
                                        │
                                        ▼
                               Password matches?
                                   ├─ Yes ─▶ JWT created & sent
                                   └─ No ──▶ 401 Unauthorized

PROTECTED REQUESTS
┌─────────┐      ┌─────────┐      ┌──────────┐
│ User    │─────▶│ React   │─────▶│ Express  │
│ wants   │      │ sends   │      │ auth     │
│ data    │      │ request │      │ middleware│
└─────────┘      │ with    │      │ verifies │
                 │ token   │      │ JWT      │
                 └─────────┘      └──────────┘
                                        │
                                        ▼
                                   Valid token?
                                   ├─ Yes ─▶ Proceed to controller
                                   └─ No ──▶ 401 Unauthorized
```

## 📊 Data Relationships

```
┌─────────────────────────────────┐
│          USER                   │
│  _id: "abc123"                  │
│  name: "John Doe"               │
│  email: "john@example.com"      │
│  password: "$2a$10$..."         │
└──────────────┬──────────────────┘
               │
               │ One-to-Many
               │
       ┌───────┴────────┬─────────────┬────────────┐
       │                │             │            │
       ▼                ▼             ▼            ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│APPLICATION 1 │ │APPLICATION 2 │ │APPLICATION 3 │ │APPLICATION 4 │
│              │ │              │ │              │ │              │
│userId: abc123│ │userId: abc123│ │userId: abc123│ │userId: abc123│
│company: "X"  │ │company: "Y"  │ │company: "Z"  │ │company: "W"  │
│status: Applied│ │status: Interview│ │status: Offer│ │status: Rejected│
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

## 🛣️ File Flow (Phase by Phase)

### Phase 2: Auth
```
server.js
  └─> routes/authRoutes.js
       └─> middleware/validate.js
            └─> controllers/authController.js
                 └─> models/User.js
                      └─> utils/jwt.js
```

### Phase 3: Applications CRUD
```
server.js
  └─> routes/applicationRoutes.js
       └─> middleware/auth.js (verify JWT)
            └─> middleware/validate.js
                 └─> controllers/applicationController.js
                      └─> models/Application.js
```

### Phase 4-5: Frontend
```
App.jsx
  └─> context/AuthContext.jsx (global state)
       └─> services/api.js (axios instance)
            └─> pages/Dashboard.jsx
                 └─> components/ApplicationCard.jsx
```

## 🔑 Key Design Decisions

| Decision | Reason |
|----------|--------|
| JWT for auth | Stateless, scalable, works with separate frontend |
| Mongoose over native driver | Schema validation, middleware, cleaner code |
| Controller pattern | Separates routing from business logic |
| Centralized error handler | Consistent error responses, DRY principle |
| Index on userId | 90% of queries filter by user, massive performance gain |
| Status enum | Prevents typos ("Applied" vs "applied"), enforces consistency |
| Separate User/Application models | Follows relational design, allows future features (teams, shared apps) |
| .env for secrets | Never commit credentials, different configs per environment |

## 🚀 Scalability Considerations

**Current Design Supports:**
- Thousands of users
- Tens of thousands of applications per user
- Fast queries with proper indexes
- Horizontal scaling (stateless JWT)

**Future Improvements:**
- Pagination for large application lists
- Redis for token blacklisting (logout)
- File uploads (resume, cover letter) with S3
- Real-time updates with WebSockets
- Multi-tenancy (companies using JobTrackr for candidates)
