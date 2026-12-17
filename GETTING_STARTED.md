# Getting Started with JobTrackr

## 🎯 What We've Built So Far (Phase 1)

✅ Complete project structure  
✅ Database models (User, Application)  
✅ Database configuration  
✅ Package dependencies defined  
✅ Architecture documentation  

## 📋 Prerequisites

Before continuing to Phase 2, ensure you have:

1. **Node.js** (v18 or higher)
   ```bash
   node --version
   ```

2. **MongoDB** (Local or Atlas)
   - **Option A**: Install MongoDB locally
   - **Option B**: Create free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

3. **Git** (for version control)
   ```bash
   git --version
   ```

## 🚀 Setup Instructions

### Step 1: Install Backend Dependencies
```bash
cd server
npm install
```

This will install:
- express, mongoose, bcryptjs, jsonwebtoken
- cors, helmet, express-rate-limit
- express-validator, dotenv
- Development tools: nodemon, jest, supertest

### Step 2: Configure Environment Variables
```bash
# In the server folder, copy the example file
copy .env.example .env

# Then edit .env with your actual values
```

**Edit server/.env:**
```env
NODE_ENV=development
PORT=5000

# If using MongoDB locally:
MONGO_URI=mongodb://localhost:27017/jobtrackr

# If using MongoDB Atlas:
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/jobtrackr

# Generate a strong JWT secret (use a random string generator)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

CLIENT_URL=http://localhost:5173
```

**🔐 Security Note:** Never commit the `.env` file! It's already in `.gitignore`.

### Step 3: Verify Models
Let's make sure the models are correct:

```bash
# Run Node.js in the server directory
node

# Then in the Node REPL:
const mongoose = require('mongoose');
const User = require('./models/User');
const Application = require('./models/Application');

console.log('User schema:', User.schema.obj);
console.log('Application schema:', Application.schema.obj);

// Exit with Ctrl+C twice
```

## 📚 Understanding the Structure

### Backend Structure
```
server/
├── config/           # Database connection setup
├── controllers/      # Business logic (Phase 2+)
├── middleware/       # Auth, validation, errors (Phase 2+)
├── models/           # ✅ User, Application schemas
│   ├── User.js       # User with password hashing
│   └── Application.js # Job application data
├── routes/           # API endpoints (Phase 2+)
├── utils/            # Helper functions (Phase 2+)
├── tests/            # Jest tests (Phase 6)
├── .env.example      # ✅ Template for environment variables
├── package.json      # ✅ Dependencies
└── server.js         # Entry point (Phase 2)
```

### Frontend Structure (Phase 4+)
```
client/
├── src/
│   ├── components/   # Reusable UI components
│   ├── pages/        # Page components
│   ├── context/      # Auth context
│   ├── services/     # API calls
│   └── utils/        # Helpers
└── package.json      # ✅ Dependencies defined
```

## 🧪 Testing Your Understanding

### Quiz 1: User Model
**Question:** When a user registers with password "test123", what gets stored in MongoDB?

<details>
<summary>Click to reveal answer</summary>

**Answer:** The password is hashed using bcrypt before saving. The database stores something like:
```json
{
  "_id": "...",
  "name": "John",
  "email": "john@test.com",
  "password": "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy",
  "createdAt": "2026-12-17T...",
  "updatedAt": "2026-12-17T..."
}
```

**Why?** The `pre('save')` middleware in User.js (lines 36-45) automatically hashes the password using bcrypt with 10 salt rounds before saving to the database.
</details>

### Quiz 2: Application Model
**Question:** A user creates a "Wishlist" job. What's the difference between `createdAt` and `appliedDate`?

<details>
<summary>Click to reveal answer</summary>

**Answer:**
- `createdAt`: Automatically set when the document is first saved to MongoDB (e.g., "2026-12-17")
- `appliedDate`: `null` for Wishlist status, only set when status changes to "Applied"

**Example:**
```json
{
  "company": "Google",
  "status": "Wishlist",
  "createdAt": "2026-12-17T10:00:00Z",  // When saved to JobTrackr
  "appliedDate": null                    // Not applied yet
}
```

Later, when user applies:
```json
{
  "company": "Google",
  "status": "Applied",
  "createdAt": "2026-12-17T10:00:00Z",  // Unchanged
  "appliedDate": "2026-12-18T14:30:00Z" // Now filled in
}
```
</details>

### Quiz 3: Indexes
**Question:** Why do we have `applicationSchema.index({ userId: 1, status: 1 })`?

<details>
<summary>Click to reveal answer</summary>

**Answer:** This compound index speeds up filtered queries. Common query patterns include:
- "Get all my applications" → uses `userId` index
- "Get all my 'Interview' status applications" → uses both `userId` and `status`

Without the index, MongoDB would scan every document in the collection. With 10,000 applications across 100 users, a query without an index might scan all 10,000. With the index, it jumps directly to that user's ~100 applications, then filters by status.

**Performance Impact:** 100x faster queries as data grows.
</details>

## 🎓 Key Concepts Reference

### 1. Mongoose Schema vs Model
```javascript
// Schema = blueprint (definition)
const userSchema = new mongoose.Schema({ ... });

// Model = constructor (creates/queries documents)
const User = mongoose.model('User', userSchema);

// Using the model:
const user = await User.create({ name: 'John' });  // Create
const users = await User.find({ status: 'active' }); // Read
```

### 2. Middleware (Hooks)
```javascript
// Runs BEFORE saving
userSchema.pre('save', async function(next) {
  // 'this' refers to the document being saved
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});
```

### 3. Instance Methods
```javascript
// Defined on schema
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Used on document instances
const user = await User.findOne({ email });
const isMatch = await user.comparePassword('test123');
```

### 4. Virtual Fields
```javascript
// Not stored in DB, computed on-the-fly
applicationSchema.virtual('isUpcomingInterview').get(function() {
  // Returns true if interview is in next 7 days
  if (!this.interviewDate) return false;
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return this.interviewDate >= now && this.interviewDate <= sevenDaysFromNow;
});

// Usage:
const app = await Application.findById(id);
console.log(app.isUpcomingInterview); // true or false (not in DB)
```

## ✅ Checklist Before Phase 2

- [ ] Node.js and MongoDB installed
- [ ] Server dependencies installed (`npm install` in server folder)
- [ ] `.env` file created with valid MongoDB URI and JWT secret
- [ ] Read and understand `server/models/User.js`
- [ ] Read and understand `server/models/Application.js`
- [ ] Can explain password hashing flow
- [ ] Can explain User-Application relationship
- [ ] Can explain why indexes are important

## 🤝 Tips for the Assessment Interview

When explaining your code:

1. **Start high-level, then drill down:**
   - "This is the User model, it handles authentication data..."
   - "The password field uses bcrypt hashing via a pre-save hook..."

2. **Explain the 'why', not just the 'what':**
   - ❌ "This is an index"
   - ✅ "This index speeds up queries filtering by userId and status, which is our most common query pattern"

3. **Show trade-off awareness:**
   - "I used bcrypt with 10 rounds for password hashing. It's slower than 8 rounds but more secure. 10 is industry standard for web apps."

4. **Connect to real-world:**
   - "The status enum prevents bugs where someone might typo 'Aplied' vs 'Applied', which would break our filters"

## 📖 Additional Reading (Optional)

- [Mongoose Documentation](https://mongoosejs.com/docs/guide.html)
- [bcrypt Explained](https://github.com/kelektiv/node.bcrypt.js#readme)
- [MongoDB Indexes](https://www.mongodb.com/docs/manual/indexes/)
- [REST API Design](https://restfulapi.net/)

## 🚀 Ready for Phase 2?

Say **"Let's start Phase 2"** when you're ready to build authentication!
