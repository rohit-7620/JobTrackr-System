# Phase 1 Review - What You Should Understand

## 🧪 How to Verify This Phase

### 1. Check Folder Structure
```bash
# View the structure
dir /s /b
```

You should see organized folders for server (backend) and client (frontend).

### 2. Review the Data Models
Open these files and understand them:
- `server/models/User.js` - How user data is structured and password hashing works
- `server/models/Application.js` - How job applications are stored and linked to users

### 3. Install Dependencies (when ready for Phase 2)
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

## 🎓 Key Concepts You Should Understand

### 1. **Mongoose Schema vs Model**
- **Schema**: Blueprint that defines structure, types, validation rules
- **Model**: Constructor function that lets you create, read, update, delete documents
- Example: `const User = mongoose.model('User', userSchema)`

### 2. **Password Hashing Flow**
```javascript
// When user registers:
1. User submits password: "myPassword123"
2. Mongoose pre-save hook runs (line 36-45 in User.js)
3. bcrypt generates a salt (random string)
4. bcrypt hashes: salt + password → "$2a$10$xyz..."
5. Only hash is stored in database

// When user logs in:
1. User submits password: "myPassword123"
2. We fetch user with password field
3. comparePassword() runs bcrypt.compare()
4. Returns true/false
```

**Why?** If database is compromised, attackers can't get real passwords.

### 3. **MongoDB Indexes**
```javascript
userSchema.index({ email: 1 }); // Speeds up login queries
applicationSchema.index({ userId: 1, status: 1 }); // Speeds up filtered queries
```

**Analogy**: Like a book index - instead of reading every page to find "JWT", you check the index and jump to page 42.

**Trade-off**: Indexes speed up reads but slightly slow down writes (acceptable for this use case).

### 4. **Relationships in MongoDB**
```javascript
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
}
```

This creates a **foreign key** relationship:
- One User → Many Applications
- Each Application belongs to exactly one User
- We can later "populate" to get user details with application data

## 🤔 3 Things to Check Yourself

### 1. **Understand the User Schema**
- Open `server/models/User.js`
- Trace through what happens when a new user registers
- Find where `select: false` is used and understand why
- Look at the `pre('save')` middleware - when does it run?

### 2. **Understand Application Schema**
- Open `server/models/Application.js`
- Why is `status` an enum instead of a plain string?
- What does the `isUpcomingInterview` virtual field do?
- Count how many indexes are defined and explain why each exists

### 3. **Environment Variables**
- Open `server/.env.example`
- Why should JWT_SECRET be strong and random?
- What happens if you use the same secret in development and production?
- Why is .env in .gitignore but .env.example is not?

## 📝 Questions to Test Your Understanding

1. **Why use bcrypt instead of storing plain text passwords?**
   <details>
   <summary>Answer</summary>
   Security. If the database is breached, hashed passwords are useless to attackers. Bcrypt is also slow by design (10 rounds), making brute force attacks impractical.
   </details>

2. **What's the difference between `createdAt` and `appliedDate`?**
   <details>
   <summary>Answer</summary>
   - `createdAt`: When the job was added to JobTrackr (saved to DB)
   - `appliedDate`: When the user actually applied to the job (may be null if status is "Wishlist")
   </details>

3. **Why is `userId` indexed in the Application model?**
   <details>
   <summary>Answer</summary>
   Most queries will be "get all applications for THIS user". Without an index, MongoDB would scan every document. With an index, it jumps directly to that user's applications. Critical for performance as the database grows.
   </details>

4. **What does `ref: 'User'` do?**
   <details>
   <summary>Answer</summary>
   Tells Mongoose this field references the User model. Allows us to use `.populate('userId')` to fetch the full user object instead of just the ID. We won't use this much since users only see their own data, but it's good for admin features later.
   </details>

## ✅ Ready for Phase 2?

You should be able to:
- [ ] Explain the folder structure to someone else
- [ ] Describe how password hashing works in the User model
- [ ] Explain the relationship between User and Application
- [ ] Understand what each dependency in package.json does
- [ ] Know what environment variables are and why they're secret

**When ready, say: "I'm ready for Phase 2"**
