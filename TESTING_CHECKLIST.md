# JobTrackr Testing Checklist

Use this checklist to verify all functionality works correctly.

## ✅ Setup Verification

- [ ] Node.js installed (`node --version`)
- [ ] MongoDB running (local or Atlas connected)
- [ ] Backend dependencies installed (`server/node_modules` exists)
- [ ] Frontend dependencies installed (`client/node_modules` exists)
- [ ] Environment files created (`.env` in both server and client)
- [ ] Backend starts without errors (`npm run dev` in server/)
- [ ] Frontend starts without errors (`npm run dev` in client/)

## ✅ Authentication Tests

### Registration
- [ ] Navigate to http://localhost:5173
- [ ] Click "Sign up" link
- [ ] Enter valid details (name, email, password 6+ chars)
- [ ] Submit form
- [ ] ✅ Success toast appears
- [ ] ✅ Redirects to dashboard
- [ ] ✅ Navbar shows user name

### Registration Validation
- [ ] Try registering with same email again
- [ ] ✅ Error toast: "User with this email already exists"
- [ ] Try password with < 6 characters
- [ ] ✅ HTML5 validation prevents submission
- [ ] Try invalid email format
- [ ] ✅ HTML5 validation prevents submission

### Login
- [ ] Click "Logout" (top right)
- [ ] ✅ Redirects to login page
- [ ] Enter correct email and password
- [ ] Submit form
- [ ] ✅ Success toast appears
- [ ] ✅ Redirects to dashboard

### Login Validation
- [ ] Try wrong password
- [ ] ✅ Error toast: "Invalid credentials"
- [ ] Try non-existent email
- [ ] ✅ Error toast: "Invalid credentials"

### Session Persistence
- [ ] Login successfully
- [ ] Refresh page (F5)
- [ ] ✅ Still logged in (doesn't redirect to login)
- [ ] ✅ Dashboard data loads

## ✅ Dashboard Tests

### Initial State (New User)
- [ ] All stat cards show "0"
- [ ] Upcoming interviews section: "No upcoming interviews in the next 7 days"
- [ ] "Quick Actions" buttons present

### Navigation
- [ ] Click "Applications" in navbar
- [ ] ✅ Navigates to /applications
- [ ] Click "Dashboard" in navbar
- [ ] ✅ Returns to dashboard

## ✅ Application CRUD Tests

### Create Application (Method 1)
- [ ] Go to Dashboard
- [ ] Click "Add New Application"
- [ ] Fill required fields:
  - Company: "Google"
  - Role: "Software Engineer"
- [ ] Leave other fields empty
- [ ] Click "Add Application"
- [ ] ✅ Success toast appears
- [ ] ✅ Modal closes
- [ ] ✅ Application count updates

### Create Application (Method 2)
- [ ] Go to Applications page
- [ ] Click "+ Add Application" button
- [ ] Fill all fields:
  - Company: "Microsoft"
  - Role: "Frontend Developer"
  - Job Link: "https://careers.microsoft.com/job123"
  - Location: "Seattle, WA"
  - Salary: "$120k-150k"
  - Status: "Applied"
  - Applied Date: (today's date)
  - Notes: "Very excited about this role!"
- [ ] Click "Add Application"
- [ ] ✅ Success toast appears
- [ ] ✅ Card appears in grid

### Create Validation
- [ ] Click "+ Add Application"
- [ ] Leave Company field empty
- [ ] Try to submit
- [ ] ✅ HTML5 validation prevents submission
- [ ] Enter invalid URL in Job Link
- [ ] ✅ HTML5 validation shows error

### Read Applications
- [ ] Should see both applications in grid
- [ ] Check Microsoft card shows:
  - ✅ Role and company
  - ✅ Location and salary
  - ✅ Status badge (yellow "Applied")
  - ✅ Applied date
  - ✅ Notes preview
  - ✅ "View Job Posting" link

### Update Application
- [ ] Click "Edit" on Google application
- [ ] ✅ Modal opens with prefilled data
- [ ] Change status to "Interview"
- [ ] Add interview date: (3 days from today)
- [ ] Add location: "Mountain View, CA"
- [ ] Add notes: "Interview scheduled with hiring manager"
- [ ] Click "Update Application"
- [ ] ✅ Success toast appears
- [ ] ✅ Card updates to show purple "Interview" badge
- [ ] ✅ Interview date displays

### Delete Application
- [ ] Click "Delete" on any application
- [ ] ✅ Confirmation dialog appears
- [ ] Click "Cancel"
- [ ] ✅ Application not deleted
- [ ] Click "Delete" again
- [ ] Click "OK" on confirmation
- [ ] ✅ Success toast appears
- [ ] ✅ Card disappears from grid

## ✅ Search & Filter Tests

### Search Functionality
- [ ] In Applications page, type "Microsoft" in search
- [ ] ✅ Shows only Microsoft application
- [ ] Type "google" (lowercase)
- [ ] ✅ Shows Google application (case-insensitive)
- [ ] Type "developer"
- [ ] ✅ Shows applications with "developer" in role
- [ ] Clear search
- [ ] ✅ Shows all applications

### Status Filter
- [ ] Select "Interview" from status dropdown
- [ ] ✅ Shows only Interview status applications
- [ ] Select "All"
- [ ] ✅ Shows all applications

### Sort Functionality
- [ ] Create 3-4 applications with different dates
- [ ] Sort by: "Date Added" / Order: "Newest First"
- [ ] ✅ Most recent at top
- [ ] Sort by: "Date Added" / Order: "Oldest First"
- [ ] ✅ Oldest at top
- [ ] Sort by: "Company" / Order: "Newest First"
- [ ] ✅ Alphabetical order (Z-A)
- [ ] Sort by: "Applied Date"
- [ ] ✅ Sorted by application date

## ✅ Dashboard Analytics Tests

### Create Test Data
Create these applications for testing:

| Company | Role | Status | Interview Date |
|---------|------|--------|----------------|
| Google | SWE | Wishlist | - |
| Microsoft | Frontend Dev | Applied | - |
| Amazon | Backend Dev | Interview | 2 days from today |
| Meta | Full Stack | Offer | - |
| Apple | iOS Dev | Rejected | - |
| Netflix | DevOps | Interview | 5 days from today |

### Verify Stats
- [ ] Go to Dashboard
- [ ] Stats show:
  - ✅ Total: 6
  - ✅ Wishlist: 1
  - ✅ Applied: 1
  - ✅ Interview: 2
  - ✅ Offer: 1
  - ✅ Rejected: 1

### Verify Upcoming Interviews
- [ ] ✅ Shows Amazon (2 days away)
- [ ] ✅ Shows Netflix (5 days away)
- [ ] ✅ Sorted by date (soonest first)
- [ ] ✅ Shows interview date and time
- [ ] ✅ Shows company and role

## ✅ Responsive Design Tests

### Mobile View (375px)
- [ ] Open Chrome DevTools (F12)
- [ ] Toggle device toolbar (Ctrl+Shift+M)
- [ ] Select "iPhone SE" or set width to 375px
- [ ] ✅ Navbar fits screen
- [ ] ✅ Dashboard stats stack vertically
- [ ] ✅ Application cards stack in single column
- [ ] ✅ Modal is scrollable
- [ ] ✅ Buttons are thumb-friendly
- [ ] ✅ No horizontal scrolling

### Tablet View (768px)
- [ ] Set width to 768px
- [ ] ✅ Application cards show 2 columns
- [ ] ✅ Dashboard stats show 3 columns
- [ ] ✅ All content readable

### Desktop View (1920px)
- [ ] Set width to 1920px
- [ ] ✅ Application cards show 3 columns
- [ ] ✅ Dashboard stats show 6 columns
- [ ] ✅ Content doesn't stretch too wide
- [ ] ✅ Max-width constraint works

## ✅ Error Handling Tests

### Network Errors
- [ ] Stop backend server
- [ ] Try to add application
- [ ] ✅ Error toast appears
- [ ] ✅ Error message is user-friendly
- [ ] Restart backend
- [ ] Try again
- [ ] ✅ Works normally

### Authentication Expiry
- [ ] In browser DevTools > Application > Local Storage
- [ ] Delete the "token" key
- [ ] Try to navigate to /applications
- [ ] ✅ Redirects to login
- [ ] Or click any action button
- [ ] ✅ Redirects to login with interceptor

### Invalid Data
- [ ] Try to edit an application
- [ ] In DevTools Network tab, copy the application ID
- [ ] In browser address bar, go to: `/applications/invalid-id`
- [ ] ✅ Handled gracefully (doesn't crash)

## ✅ Security Tests

### Authorization
- [ ] Register two different users (User A and User B)
- [ ] As User A, create an application
- [ ] Copy the application ID from network request
- [ ] Logout and login as User B
- [ ] Try to edit User A's application (using API or manual URL)
- [ ] ✅ Should be forbidden or not accessible

### Password Security
- [ ] Register a user with password "test123"
- [ ] Check MongoDB database (Compass or CLI)
- [ ] ✅ Password field is hashed (starts with $2a$)
- [ ] ✅ Not storing plain text password

### Token Security
- [ ] Login and copy JWT token from localStorage
- [ ] Go to https://jwt.io
- [ ] Paste token in debugger
- [ ] ✅ Payload contains only user ID
- [ ] ✅ No sensitive data (password, email, etc.)
- [ ] ✅ Has expiration time (exp field)

## ✅ Browser Compatibility Tests

Test in multiple browsers:

### Chrome
- [ ] All features work
- [ ] No console errors

### Firefox
- [ ] All features work
- [ ] No console errors

### Edge
- [ ] All features work
- [ ] No console errors

### Safari (if available)
- [ ] All features work
- [ ] No console errors

## ✅ Automated Backend Tests

```bash
cd server
npm test
```

- [ ] ✅ All auth tests pass (6 tests)
- [ ] ✅ All application tests pass (14 tests)
- [ ] ✅ No errors or warnings
- [ ] ✅ Test coverage > 85%

## ✅ Performance Tests

### Load Time
- [ ] Clear browser cache
- [ ] Open Network tab (Throttling: Fast 3G)
- [ ] Navigate to login page
- [ ] ✅ Loads in < 3 seconds
- [ ] Login and go to dashboard
- [ ] ✅ Dashboard loads in < 2 seconds

### Large Dataset
- [ ] Create 50+ applications (use Postman or script)
- [ ] Go to Applications page
- [ ] ✅ Loads without lag
- [ ] Try searching
- [ ] ✅ Search is instant
- [ ] Try filtering
- [ ] ✅ Filter updates immediately

## 📝 Testing Summary

| Category | Total Tests | Passed | Failed |
|----------|-------------|--------|--------|
| Setup | 7 | | |
| Authentication | 10 | | |
| Dashboard | 5 | | |
| CRUD Operations | 12 | | |
| Search & Filter | 8 | | |
| Analytics | 4 | | |
| Responsive Design | 10 | | |
| Error Handling | 6 | | |
| Security | 5 | | |
| Browser Compatibility | 4 | | |
| Automated Tests | 4 | | |
| Performance | 5 | | |
| **TOTAL** | **80** | | |

## 🐛 Known Issues

Document any issues found:

1. Issue: _________________________
   - Steps to reproduce: _________________________
   - Expected: _________________________
   - Actual: _________________________
   - Severity: High / Medium / Low

## ✅ Ready for Submission

After completing this checklist:

- [ ] All critical tests pass (auth, CRUD, security)
- [ ] No console errors in browser
- [ ] No unhandled promise rejections
- [ ] Automated tests pass
- [ ] README.md is complete
- [ ] CODE0_USAGE_DOCUMENTATION.md is detailed
- [ ] Screenshots added to README
- [ ] Repository is public on GitHub
- [ ] .env files are NOT committed (check .gitignore)
- [ ] Code is well-commented
- [ ] No TODO comments left in code

---

**Testing Date**: __________  
**Tested By**: __________  
**Overall Assessment**: ☐ Pass ☐ Fail ☐ Needs Revision
