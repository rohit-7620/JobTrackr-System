# Testing Edge Cases - Applications API

This document outlines critical edge cases you should test manually to ensure the Applications API is robust and secure.

## 🔐 Authentication & Authorization Edge Cases

### 1. **No Token Provided**
- **Test**: Make request without `Authorization` header
- **Expected**: `401 Unauthorized` - "No token provided"
- **Why**: Prevents unauthenticated access

### 2. **Malformed Token**
- **Test**: Send token without "Bearer " prefix: `Authorization: abc123xyz`
- **Expected**: `401 Unauthorized` - "No token provided"
- **Why**: Enforces proper token format

### 3. **Invalid/Corrupted Token**
- **Test**: Send malformed JWT: `Authorization: Bearer invalidtoken123`
- **Expected**: `401 Unauthorized` - "Invalid token"
- **Why**: Rejects tampered or corrupted tokens

### 4. **Expired Token**
- **Test**: Use an expired JWT (you may need to manually create one with past expiry)
- **Expected**: `401 Unauthorized` - "Token expired"
- **Why**: Forces users to re-authenticate

### 5. **Deleted User's Token**
- **Test**: Delete a user from DB, then use their valid token
- **Expected**: `401 Unauthorized` - "User no longer exists"
- **Why**: Prevents access with orphaned tokens

---

## 🛡️ Ownership & Access Control

### 6. **Access Another User's Application (GET)**
```http
GET /api/v1/applications/675abc123def456789012345
Authorization: Bearer <user_A_token>
```
- **Test**: User A tries to get User B's application by ID
- **Expected**: `403 Forbidden` - "Not authorized to access"
- **Why**: Prevents data leakage between users

### 7. **Update Another User's Application (PUT)**
```http
PUT /api/v1/applications/675abc123def456789012345
Authorization: Bearer <user_A_token>
Content-Type: application/json

{
  "company": "Hacked Company",
  "status": "Offer"
}
```
- **Expected**: `403 Forbidden` - "Not authorized to update"
- **Why**: Critical security - prevents data tampering

### 8. **Delete Another User's Application (DELETE)**
```http
DELETE /api/v1/applications/675abc123def456789012345
Authorization: Bearer <user_A_token>
```
- **Expected**: `403 Forbidden` - "Not authorized to delete"
- **Why**: Prevents malicious data deletion

### 9. **Inject userId in Request Body (CREATE)**
```http
POST /api/v1/applications
Authorization: Bearer <user_A_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "userId": "675different_user_id_here"
}
```
- **Expected**: Application created with correct userId (from token, not body)
- **Why**: Prevents users from creating applications for other users

### 10. **Change userId in Request Body (UPDATE)**
```http
PUT /api/v1/applications/675abc123def456789012345
Authorization: Bearer <user_A_token>
Content-Type: application/json

{
  "userId": "675different_user_id_here"
}
```
- **Expected**: `400 Bad Request` - "Cannot modify userId"
- **Why**: Prevents ownership hijacking

---

## 🔢 Invalid IDs

### 11. **Non-existent Application ID**
```http
GET /api/v1/applications/675000000000000000000000
Authorization: Bearer <valid_token>
```
- **Expected**: `404 Not Found` - "Application not found"
- **Why**: Graceful handling of missing resources

### 12. **Malformed MongoDB ObjectId**
```http
GET /api/v1/applications/invalid-id-format
Authorization: Bearer <valid_token>
```
- **Expected**: `400 Bad Request` - "Invalid application ID"
- **Why**: Prevents Mongoose CastError crashes

### 13. **Empty ID Parameter**
```http
GET /api/v1/applications/
Authorization: Bearer <valid_token>
```
- **Expected**: Returns list of all applications (not an error)
- **Why**: Route should match GET / instead

---

## 📋 Validation Edge Cases

### 14. **Missing Required Fields (CREATE)**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "salary": "$100k"
}
```
- **Expected**: `400 Bad Request` with errors for missing `company` and `role`
- **Why**: Enforces required fields

### 15. **Empty String for Required Fields**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "",
  "role": "   "
}
```
- **Expected**: `400 Bad Request` - Empty/whitespace-only strings rejected
- **Why**: `.trim().notEmpty()` validation catches this

### 16. **Exceeding Max Length**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "A very long company name that exceeds one hundred characters limit and should be rejected by validation...",
  "role": "Engineer"
}
```
- **Expected**: `400 Bad Request` - "Company name cannot exceed 100 characters"
- **Why**: Prevents database bloat and UI issues

### 17. **Invalid Status Value**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "status": "Pending"
}
```
- **Expected**: `400 Bad Request` - "Status must be one of: Wishlist, Applied..."
- **Why**: Enforces enum values

### 18. **Invalid URL Format**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "jobLink": "not-a-valid-url"
}
```
- **Expected**: `400 Bad Request` - "Job link must be a valid URL"
- **Why**: Prevents broken links

### 19. **Invalid Date Format**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "appliedDate": "12/25/2024"
}
```
- **Expected**: `400 Bad Request` - "Applied date must be a valid date"
- **Why**: Enforces ISO 8601 format (YYYY-MM-DD)

### 20. **Notes Exceeding Limit**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "notes": "Lorem ipsum dolor sit amet... (1001+ characters)"
}
```
- **Expected**: `400 Bad Request` - "Notes cannot exceed 1000 characters"
- **Why**: Database constraint

---

## 🔍 Query Parameter Edge Cases

### 21. **Invalid Status Filter**
```http
GET /api/v1/applications?status=InvalidStatus
Authorization: Bearer <valid_token>
```
- **Expected**: `400 Bad Request` - "Invalid status value"
- **Why**: Prevents incorrect filtering

### 22. **Invalid Sort Field**
```http
GET /api/v1/applications?sortBy=invalidField
Authorization: Bearer <valid_token>
```
- **Expected**: `400 Bad Request` - "Invalid sortBy field"
- **Why**: Prevents MongoDB errors

### 23. **Invalid Sort Order**
```http
GET /api/v1/applications?order=random
Authorization: Bearer <valid_token>
```
- **Expected**: `400 Bad Request` - "Order must be asc or desc"
- **Why**: Enforces valid sort directions

---

## 🗑️ Deletion Edge Cases

### 24. **Delete Non-existent Application**
```http
DELETE /api/v1/applications/675000000000000000000000
Authorization: Bearer <valid_token>
```
- **Expected**: `404 Not Found` - "Application not found"
- **Why**: Can't delete what doesn't exist

### 25. **Delete Already Deleted Application (Double Delete)**
```http
DELETE /api/v1/applications/675abc123def456789012345
DELETE /api/v1/applications/675abc123def456789012345  # Second time
Authorization: Bearer <valid_token>
```
- **Expected**: First succeeds, second returns `404 Not Found`
- **Why**: Idempotency - safe to retry

---

## 📊 Statistics Edge Cases

### 26. **Stats for User with No Applications**
```http
GET /api/v1/applications/stats
Authorization: Bearer <new_user_token>
```
- **Expected**: 
```json
{
  "success": true,
  "data": {
    "Wishlist": 0,
    "Applied": 0,
    "Interview": 0,
    "Offer": 0,
    "Rejected": 0,
    "total": 0
  }
}
```
- **Why**: Gracefully handles empty datasets

---

## 📅 Upcoming Interviews Edge Cases

### 27. **No Upcoming Interviews**
```http
GET /api/v1/applications/upcoming
Authorization: Bearer <valid_token>
```
- **Expected**: `{ "success": true, "count": 0, "data": [] }`
- **Why**: Empty array is valid

### 28. **Past Interview Dates**
- **Test**: Create applications with `interviewDate` in the past
- **Expected**: Should NOT appear in `/upcoming` endpoint
- **Why**: Only future interviews matter

### 29. **Interviews More Than 7 Days Away**
- **Test**: Create applications with `interviewDate` 10 days from now
- **Expected**: Should NOT appear in `/upcoming` endpoint
- **Why**: "Upcoming" means within 7 days

---

## 🔀 Race Conditions & Concurrency

### 30. **Simultaneous Updates to Same Application**
- **Test**: Send two PUT requests to same ID at the exact same time
- **Expected**: Both should succeed; last write wins
- **Why**: MongoDB handles this, but check for data consistency

### 31. **Update After Delete**
- **Test**: 
  1. User A starts deleting application
  2. User B tries to update same application before delete completes
- **Expected**: Depends on timing - either 404 or update succeeds
- **Why**: Real-world race condition

---

## 🌐 Network & Input Edge Cases

### 32. **Null Values in Request Body**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "salary": null
}
```
- **Expected**: Should succeed (optional fields can be null/omitted)
- **Why**: Null is different from empty string

### 33. **Extra Unexpected Fields**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "Test Corp",
  "role": "Engineer",
  "unexpectedField": "hacker data",
  "isAdmin": true
}
```
- **Expected**: Application created; unexpected fields ignored
- **Why**: Mongoose schema protects against this

### 34. **SQL Injection Attempts in Search**
```http
GET /api/v1/applications?search='; DROP TABLE applications; --
Authorization: Bearer <valid_token>
```
- **Expected**: Treated as regular search string; no SQL injection
- **Why**: MongoDB uses NoSQL, regex is safe

### 35. **XSS in Text Fields**
```http
POST /api/v1/applications
Authorization: Bearer <valid_token>
Content-Type: application/json

{
  "company": "<script>alert('XSS')</script>",
  "role": "Engineer"
}
```
- **Expected**: Data stored as-is (sanitization happens in frontend)
- **Why**: Backend stores raw data; frontend escapes HTML

---

## 🧪 How to Test

### Using Postman/Insomnia:
1. Create a user and get a JWT token
2. Try each test case above
3. Verify response status codes and messages

### Using cURL:
```bash
# Example: Test missing token
curl -X GET http://localhost:5000/api/v1/applications

# Example: Test invalid ID
curl -X GET http://localhost:5000/api/v1/applications/invalid-id \
  -H "Authorization: Bearer <your_token>"

# Example: Test missing required fields
curl -X POST http://localhost:5000/api/v1/applications \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{"salary":"$100k"}'
```

### Automated Testing (Jest/Supertest):
Consider writing automated tests for critical edge cases (#6-10, #14-15).

---

## ✅ Testing Checklist

- [ ] All authentication failures return 401
- [ ] Accessing other users' data returns 403
- [ ] Invalid IDs return 400 or 404
- [ ] Missing required fields return 400 with descriptive errors
- [ ] Validation works for all string length limits
- [ ] Enum values are enforced
- [ ] Date and URL validation works
- [ ] Query parameter validation catches invalid values
- [ ] Stats endpoint handles empty datasets
- [ ] Upcoming interviews filters correctly by date range
- [ ] userId cannot be modified via request body

---

## 🚨 Critical Security Tests (MUST TEST)

**Priority 1 (Security Vulnerabilities):**
- #6, #7, #8: Accessing other users' data
- #9, #10: userId manipulation
- #4: Expired token handling

**Priority 2 (Data Integrity):**
- #14, #15: Missing/empty required fields
- #17: Invalid status values
- #12: Malformed IDs

**Priority 3 (User Experience):**
- #11: Non-existent resources
- #26, #27: Empty datasets
- #16: Length validations

Good luck testing! 🧪
