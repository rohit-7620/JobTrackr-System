# Mongoose Schema Review & Recommendations

## 📊 Overall Assessment

Your schemas are **well-structured** with good foundations. Here's what you're doing right:
- ✅ Proper indexing strategy
- ✅ Validation rules in place
- ✅ Timestamps enabled
- ✅ Password hashing middleware
- ✅ Security-conscious (password select: false)

However, there are **10 key improvements** that will enhance performance, data integrity, and user experience.

---

## 🔴 Critical Issues (Fix Immediately)

### 1. **User Model: Email Regex is Too Restrictive**

**Current Problem:**
```javascript
match: [
  /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
  'Please provide a valid email',
]
```

**Issues:**
- ❌ Only allows 2-3 character TLDs (`.com`, `.org`) - **rejects `.info`, `.tech`, `.email`**
- ❌ Doesn't support `+` in emails (e.g., `user+test@gmail.com`)
- ❌ Doesn't support international domains

**Fix:**
```javascript
match: [
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  'Please provide a valid email',
]
```

**Why:**
- Simpler, more permissive pattern
- Accepts all modern TLDs
- Supports `+` addressing (useful for testing)
- Let email providers validate the format, not your regex

**Impact:** HIGH - Current regex will reject valid user emails

---

### 2. **User Model: Missing Unique Index**

**Current Problem:**
```javascript
email: {
  unique: true,  // ⚠️ This is a schema-level constraint, not a DB index
  // ...
}
userSchema.index({ email: 1 }); // This creates the index
```

**Issue:**
- The `unique: true` in the schema **does NOT automatically create a unique index**
- You have a regular index, but duplicates are still possible at DB level

**Fix:**
```javascript
// Remove the separate index line
// userSchema.index({ email: 1 }); 

// Instead, make the existing index unique
userSchema.index({ email: 1 }, { unique: true });
```

**Or simpler (recommended):**
```javascript
// Mongoose DOES create a unique index if you combine unique + index
email: {
  type: String,
  required: [true, 'Please provide an email'],
  unique: true,
  lowercase: true,
  trim: true,
  index: true, // ← Add this
  // ...
}
```

**Why:**
- Prevents duplicate email registrations at database level
- Schema-level `unique` only works if you've run `Model.syncIndexes()`
- Explicit unique index guarantees enforcement

**Impact:** HIGH - Risk of duplicate accounts

---

### 3. **Application Model: Missing Index Efficiency**

**Current Problem:**
```javascript
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, appliedDate: -1 });
applicationSchema.index({ userId: 1, interviewDate: 1 });
```

**Issue:**
- You have 3 compound indexes, but MongoDB can only use **one index per query**
- The first index on `userId` is redundant (you already defined `index: true` on the field)
- Too many indexes = slower writes (every insert/update must update all indexes)

**Fix:**
```javascript
// Remove the field-level index
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: [true, 'User ID is required'],
  // index: true, // ← REMOVE THIS
}

// Keep these compound indexes (they cover userId anyway)
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, appliedDate: -1 });
applicationSchema.index({ userId: 1, interviewDate: 1 });

// Add sparse index for interview queries (see below)
applicationSchema.index(
  { userId: 1, interviewDate: 1 },
  { sparse: true } // Only index docs with interviewDate
);
```

**Why:**
- Compound indexes with `userId` as first field can serve queries filtering by `userId` alone
- Field-level `userId` index is redundant
- Sparse index on `interviewDate` saves space (most apps won't have interview dates)

**Impact:** MEDIUM - Improves write performance, reduces index bloat

---

## 🟡 Important Improvements

### 4. **User Model: Add Email Normalization**

**Problem:** `user@gmail.com` and `USER@Gmail.Com` are stored differently

**Fix:**
Add a pre-save hook to normalize emails:

```javascript
// Add after the password hashing middleware
userSchema.pre('save', function (next) {
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase().trim();
  }
  next();
});
```

**Why:**
- Ensures `User@Example.Com` and `user@example.com` are treated as the same
- Prevents confusion during login
- `lowercase: true` only works on schema validation, not updates

**Impact:** MEDIUM - Improves user experience

---

### 5. **User Model: Add Account Status Field**

**Problem:** No way to soft-delete or disable accounts

**Fix:**
```javascript
isActive: {
  type: Boolean,
  default: true,
},
```

**Why:**
- Allows suspending accounts without deletion
- Useful for moderation or account recovery
- Can prevent login for deactivated users

**Usage in auth middleware:**
```javascript
if (!user.isActive) {
  return res.status(403).json({ error: 'Account deactivated' });
}
```

**Impact:** MEDIUM - Enables account management

---

### 6. **Application Model: Add Text Search Index**

**Problem:** Search queries use regex, which is slow and can't use indexes

**Current Search:**
```javascript
query.$or = [
  { company: { $regex: search, $options: 'i' } },
  { role: { $regex: search, $options: 'i' } },
];
```

**Fix:**
Add a text index:

```javascript
// Add after other indexes
applicationSchema.index(
  { company: 'text', role: 'text', location: 'text' },
  { 
    weights: { 
      company: 3,  // Company matches are most important
      role: 2,     // Role matches are important
      location: 1  // Location matches are less important
    },
    name: 'application_search_index'
  }
);
```

**Update controller search logic:**
```javascript
if (search) {
  query.$text = { $search: search };
}

// Can also sort by relevance
const sort = search 
  ? { score: { $meta: 'textScore' } } 
  : { [sortBy]: sortOrder };
```

**Why:**
- 10-100x faster than regex for large datasets
- Supports multi-word searches ("Google Engineer")
- Case-insensitive by default
- Supports relevance scoring

**Impact:** HIGH - Dramatically improves search performance

---

### 7. **Application Model: Validate Date Logic**

**Problem:** No validation that `appliedDate` is in the past or `interviewDate` is in the future

**Fix:**
Add custom validators:

```javascript
appliedDate: {
  type: Date,
  default: null,
  validate: {
    validator: function(date) {
      if (!date) return true; // Null is allowed
      return date <= new Date(); // Must be in the past
    },
    message: 'Applied date cannot be in the future'
  }
},
interviewDate: {
  type: Date,
  default: null,
  validate: {
    validator: function(date) {
      if (!date) return true; // Null is allowed
      return date >= new Date(Date.now() - 24 * 60 * 60 * 1000); // Allow 1 day grace period
    },
    message: 'Interview date cannot be more than 1 day in the past'
  }
}
```

**Why:**
- Prevents user errors (typos in dates)
- Ensures data quality
- 1-day grace period allows recording yesterday's interviews

**Impact:** MEDIUM - Improves data integrity

---

### 8. **Application Model: Add URL Validation**

**Problem:** `jobLink` accepts any string, not validated as URL

**Fix:**
```javascript
jobLink: {
  type: String,
  trim: true,
  maxlength: [500, 'Job link cannot exceed 500 characters'],
  validate: {
    validator: function(url) {
      if (!url) return true; // Empty is allowed
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    },
    message: 'Job link must be a valid URL'
  }
}
```

**Why:**
- Ensures clickable links in frontend
- Prevents typos like "httpss://" or "www.example" (missing protocol)
- Native URL validation is more robust than regex

**Impact:** MEDIUM - Better data quality

---

### 9. **Both Models: Add Soft Delete Support**

**Problem:** Deleted data is lost forever

**Fix:**
Add to both schemas:

```javascript
deletedAt: {
  type: Date,
  default: null,
},
```

**Add query middleware:**
```javascript
// User model
userSchema.pre(/^find/, function(next) {
  // Automatically exclude soft-deleted users from queries
  this.where({ deletedAt: null });
  next();
});

// Application model  
applicationSchema.pre(/^find/, function(next) {
  // Automatically exclude soft-deleted applications
  this.where({ deletedAt: null });
  next();
});
```

**Update delete operations:**
```javascript
// Instead of: await Application.findByIdAndDelete(id);
await Application.findByIdAndUpdate(id, { deletedAt: new Date() });
```

**Why:**
- Allows data recovery
- Maintains referential integrity
- Can audit deletion history
- Useful for GDPR compliance (need to prove deletion)

**Impact:** MEDIUM - Enables data recovery

---

### 10. **Application Model: Add Duplicate Detection**

**Problem:** Users might accidentally create duplicate applications

**Fix:**
Add a unique compound index:

```javascript
applicationSchema.index(
  { userId: 1, company: 1, role: 1, deletedAt: 1 },
  { 
    unique: true,
    partialFilterExpression: { deletedAt: null }
  }
);
```

**Why:**
- Prevents exact duplicates (same user, company, role)
- `partialFilterExpression` allows re-creating after soft delete
- Better UX than "You already applied here"

**Caveat:** This is strict. Consider making it optional based on your use case.

**Impact:** LOW-MEDIUM - Prevents duplicate entries

---

## 📈 Performance Optimization Summary

### Index Usage Analysis

| Query Pattern | Index Used | Efficiency |
|--------------|------------|------------|
| `find({ userId })` | `{ userId: 1, status: 1 }` | ✅ Optimal (prefix) |
| `find({ userId, status })` | `{ userId: 1, status: 1 }` | ✅ Optimal |
| `find({ userId }).sort({ appliedDate: -1 })` | `{ userId: 1, appliedDate: -1 }` | ✅ Optimal |
| `find({ userId, status }).sort({ appliedDate: -1 })` | `{ userId: 1, status: 1 }` | ⚠️ Index + in-memory sort |
| `find({ email })` | `{ email: 1 }` | ✅ Optimal |
| Text search | `{ company: 'text', role: 'text' }` | ✅ Optimal (after adding) |

### Write Performance Impact
- Current: 4 indexes per application write
- Optimized: 3 indexes (remove redundant userId index)
- With soft delete: 4 indexes (add compound unique index)

---

## 🔧 Validation Summary

### User Model Validations
| Field | Current | Recommended |
|-------|---------|-------------|
| name | ✅ Required, trimmed, max 50 | Keep as-is |
| email | ⚠️ Restrictive regex | ✅ Simpler regex |
| password | ✅ Min 6 chars, hashed | Consider min 8 chars |
| email uniqueness | ⚠️ Schema-level only | ✅ Add unique index |

### Application Model Validations
| Field | Current | Recommended |
|-------|---------|-------------|
| company | ✅ Required, max 100 | Keep as-is |
| role | ✅ Required, max 100 | Keep as-is |
| jobLink | ⚠️ No URL validation | ✅ Add URL validator |
| status | ✅ Enum | Keep as-is |
| appliedDate | ⚠️ No date validation | ✅ Validate past dates |
| interviewDate | ⚠️ No date validation | ✅ Validate future dates |

---

## 🚀 Implementation Priority

### Phase 1: Critical (Do First)
1. ✅ Fix email regex (User)
2. ✅ Add unique index to email (User)
3. ✅ Remove redundant userId index (Application)

### Phase 2: Important (Do Soon)
4. ✅ Add text search index (Application)
5. ✅ Add URL validation (Application)
6. ✅ Add date validation (Application)

### Phase 3: Nice to Have (Do Later)
7. ✅ Add email normalization hook (User)
8. ✅ Add isActive field (User)
9. ✅ Add soft delete support (Both)
10. ✅ Add duplicate prevention (Application)

---

## 📝 Additional Best Practices

### 1. Consider Adding Schema Methods

```javascript
// User model - generate JWT
userSchema.methods.generateAuthToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// Application model - check if stale (no updates in 30 days)
applicationSchema.methods.isStale = function() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return this.updatedAt < thirtyDaysAgo;
};
```

### 2. Add Pre-Save Validation Hooks

```javascript
// Auto-set appliedDate when status changes to "Applied"
applicationSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'Applied' && !this.appliedDate) {
    this.appliedDate = new Date();
  }
  next();
});
```

### 3. Consider Adding Analytics Fields

```javascript
// Application model - track how long in each stage
stageTimestamps: {
  wishlisted: Date,
  applied: Date,
  interviewed: Date,
  offered: Date,
  rejected: Date
}
```

---

## 🎯 Final Recommendations

**Must Do:**
- Fix email regex
- Add unique index to email
- Optimize userId indexing

**Should Do:**
- Add text search for better performance
- Add URL and date validation
- Add soft delete support

**Nice to Have:**
- Duplicate prevention
- Account status field
- Schema helper methods

Your schemas are already solid - these improvements will make them **production-grade** and **scalable** for thousands of users.

Would you like me to implement any of these changes?
