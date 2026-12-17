# Schema Migration Guide

This guide walks you through implementing the improved schema changes safely.

## 🎯 Overview

You have two options:
1. **Replace files** - Rename improved files to replace originals (recommended for new projects)
2. **Manual updates** - Apply changes incrementally to existing files

## ⚠️ Before You Start

**If you have production data:**
- ✅ Backup your database
- ✅ Test migrations in development first
- ✅ Consider downtime during index rebuilds

**If you're in early development (no important data):**
- ✅ Just replace the files and rebuild indexes

---

## Option 1: Replace Files (New Projects)

### Step 1: Backup Original Files
```bash
# In server/models directory
copy User.js User.backup.js
copy Application.js Application.backup.js
```

### Step 2: Replace with Improved Versions
```bash
copy User.improved.js User.js
copy Application.improved.js Application.js
```

### Step 3: Rebuild Indexes
Create a script `rebuildIndexes.js`:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Application = require('./models/Application');

async function rebuildIndexes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    console.log('Dropping old indexes...');
    await User.collection.dropIndexes();
    await Application.collection.dropIndexes();

    console.log('Creating new indexes...');
    await User.syncIndexes();
    await Application.syncIndexes();

    console.log('✅ Indexes rebuilt successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

rebuildIndexes();
```

### Step 4: Run Migration
```bash
node rebuildIndexes.js
```

### Step 5: Test
```bash
npm test
# Or manually test authentication and CRUD operations
```

---

## Option 2: Manual Updates (Existing Projects)

Apply changes in phases to minimize disruption.

### Phase 1: Critical Fixes (5 minutes)

#### User Model - Fix Email Regex
```javascript
// FIND THIS:
match: [
  /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
  'Please provide a valid email',
]

// REPLACE WITH:
match: [
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  'Please provide a valid email',
]
```

#### User Model - Fix Email Index
```javascript
// FIND THIS:
userSchema.index({ email: 1 });

// REPLACE WITH:
userSchema.index({ email: 1 }, { unique: true });
```

#### Application Model - Remove Redundant Index
```javascript
// FIND THIS:
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: [true, 'User ID is required'],
  index: true, // ← REMOVE THIS LINE
}

// CHANGE TO:
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: [true, 'User ID is required'],
  // index: true removed (covered by compound indexes)
}
```

**Run index rebuild after Phase 1:**
```bash
node rebuildIndexes.js
```

---

### Phase 2: Add Text Search (10 minutes)

#### Application Model - Add Text Index
Add after existing indexes:

```javascript
// Add this after other indexes
applicationSchema.index(
  { company: 'text', role: 'text', location: 'text' },
  {
    weights: {
      company: 3,
      role: 2,
      location: 1,
    },
    name: 'application_search_index',
  }
);
```

#### Update Controller - Use Text Search
In `controllers/applicationController.js`, update `getApplications`:

```javascript
// FIND THIS:
if (search) {
  query.$or = [
    { company: { $regex: search, $options: 'i' } },
    { role: { $regex: search, $options: 'i' } },
  ];
}

// REPLACE WITH:
if (search) {
  query.$text = { $search: search };
}
```

**Rebuild indexes:**
```bash
node rebuildIndexes.js
```

---

### Phase 3: Add Validation (15 minutes)

#### Application Model - Add URL Validation
```javascript
// FIND jobLink field
jobLink: {
  type: String,
  trim: true,
  maxlength: [500, 'Job link cannot exceed 500 characters'],
  // ADD THIS:
  validate: {
    validator: function (url) {
      if (!url) return true;
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    },
    message: 'Job link must be a valid URL',
  },
}
```

#### Application Model - Add Date Validation
```javascript
// FIND appliedDate field
appliedDate: {
  type: Date,
  default: null,
  // ADD THIS:
  validate: {
    validator: function (date) {
      if (!date) return true;
      return date <= new Date();
    },
    message: 'Applied date cannot be in the future',
  },
}

// FIND interviewDate field
interviewDate: {
  type: Date,
  default: null,
  // ADD THIS:
  validate: {
    validator: function (date) {
      if (!date) return true;
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return date >= oneDayAgo;
    },
    message: 'Interview date cannot be more than 1 day in the past',
  },
}
```

**No index rebuild needed** - restart server to apply validation.

---

### Phase 4: Add Soft Delete (20 minutes)

#### Both Models - Add deletedAt Field
```javascript
// Add to both User and Application schemas
deletedAt: {
  type: Date,
  default: null,
  select: false,
}
```

#### Both Models - Add Query Middleware
```javascript
// Add to both schemas (before module.exports)
userSchema.pre(/^find/, function (next) {
  if (!this.getQuery().deletedAt) {
    this.where({ deletedAt: null });
  }
  next();
});

applicationSchema.pre(/^find/, function (next) {
  if (!this.getQuery().deletedAt) {
    this.where({ deletedAt: null });
  }
  next();
});
```

#### Update Delete Controllers
In `controllers/applicationController.js`:

```javascript
// FIND deleteApplication function
// REPLACE findByIdAndDelete with:
await Application.findByIdAndUpdate(req.params.id, { 
  deletedAt: new Date() 
});
```

**No index rebuild needed** - restart server.

---

### Phase 5: Add Helper Methods (10 minutes)

#### User Model - Add generateAuthToken
```javascript
// Add after comparePassword method
userSchema.methods.generateAuthToken = function () {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: this._id, email: this.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};
```

#### Application Model - Add Helper Methods
```javascript
// Add before module.exports
applicationSchema.methods.isStale = function () {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return this.updatedAt < thirtyDaysAgo;
};

applicationSchema.methods.softDelete = function () {
  this.deletedAt = new Date();
  return this.save();
};
```

**No index rebuild needed** - restart server.

---

### Phase 6: Add Account Status (5 minutes)

#### User Model - Add isActive Field
```javascript
// Add after password field
isActive: {
  type: Boolean,
  default: true,
  select: false,
}
```

#### Update Auth Middleware
In `middleware/auth.js`, add after finding user:

```javascript
// Check if user is active
if (!user.isActive) {
  return res.status(403).json({
    success: false,
    error: 'Account has been deactivated',
  });
}
```

**No index rebuild needed** - restart server.

---

## 🧪 Testing After Migration

### 1. Test Authentication
```bash
# Register new user
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 2. Test Text Search
```bash
curl -X GET "http://localhost:5000/api/v1/applications?search=Google" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Test Validation
```bash
# Test URL validation
curl -X POST http://localhost:5000/api/v1/applications \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"company":"Test","role":"Engineer","jobLink":"invalid-url"}'

# Should return 400 error

# Test date validation
curl -X POST http://localhost:5000/api/v1/applications \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"company":"Test","role":"Engineer","appliedDate":"2030-01-01"}'

# Should return 400 error
```

### 4. Test Soft Delete
```bash
# Delete application (should soft delete)
curl -X DELETE http://localhost:5000/api/v1/applications/YOUR_APP_ID \
  -H "Authorization: Bearer YOUR_TOKEN"

# Try to fetch it (should return 404)
curl -X GET http://localhost:5000/api/v1/applications/YOUR_APP_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔄 Rollback Plan

If something goes wrong:

### Quick Rollback
```bash
# Restore original files
copy User.backup.js User.js
copy Application.backup.js Application.js

# Restart server
npm run dev
```

### Rebuild Original Indexes
```javascript
// Run rebuildIndexes.js with original models
node rebuildIndexes.js
```

---

## 📊 Performance Comparison

### Before Optimization
- 4 indexes per application
- Regex search (slow on large datasets)
- No duplicate prevention

### After Optimization
- 3 compound indexes (more efficient)
- Text search (10-100x faster)
- Duplicate prevention
- Soft delete support

---

## ✅ Migration Checklist

- [ ] Backed up database
- [ ] Backed up original model files
- [ ] Applied Phase 1 (critical fixes)
- [ ] Rebuilt indexes
- [ ] Tested authentication
- [ ] Applied Phase 2 (text search)
- [ ] Tested search functionality
- [ ] Applied Phase 3 (validation)
- [ ] Tested validation rules
- [ ] Applied Phase 4 (soft delete)
- [ ] Tested delete operations
- [ ] Applied Phase 5 (helper methods)
- [ ] Applied Phase 6 (account status)
- [ ] Verified all tests pass
- [ ] Updated API documentation

---

## 🚨 Common Issues

### Issue: "Index already exists"
**Solution:** Drop indexes first:
```javascript
await Model.collection.dropIndexes();
await Model.syncIndexes();
```

### Issue: "E11000 duplicate key error"
**Solution:** You have duplicate emails. Find and remove:
```javascript
const duplicates = await User.aggregate([
  { $group: { _id: '$email', count: { $sum: 1 } } },
  { $match: { count: { $gt: 1 } } }
]);
// Manually resolve duplicates
```

### Issue: Validation fails on existing data
**Solution:** Migration script to fix old data:
```javascript
// Fix invalid URLs
await Application.updateMany(
  { jobLink: { $exists: true, $ne: null } },
  [
    {
      $set: {
        jobLink: {
          $cond: [
            { $regexMatch: { input: '$jobLink', regex: /^https?:\/\// } },
            '$jobLink',
            null
          ]
        }
      }
    }
  ]
);
```

---

Need help with the migration? Let me know which phase you're on!
