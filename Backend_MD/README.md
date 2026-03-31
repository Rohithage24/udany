# OTP Auth Backend — Complete Setup Guide

## Project Structure
```
backend/
├── config/
│   └── mongodb.js          ← MongoDB connection
├── controllers/
│   └── auth.controllers.js ← sendOtp, verifyOtp, getProfile, updateProfile, logout
├── middlewares/
│   └── authMiddleware.js   ← JWT cookie verification
├── models/
│   └── auth.model.js       ← User schema (mobile, name, otp, otpExpiry...)
├── routes/
│   └── auth.routes.js      ← All API routes with rate limiting
├── .env                    ← Environment variables
├── app.js                  ← Express app setup
├── index.js                ← Server entry point
└── package.json
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure .env
```env
PORT=6000
MONGODB_URI=mongodb://localhost:27017/otp_auth_db
JWT_SECRET=your_super_secret_key
USE_MOCK_OTP=true         ← prints OTP to console, no Twilio needed
```

### 3. Start MongoDB
Make sure MongoDB is running on your machine:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

### 4. Start the server
```bash
npm run dev      # development with nodemon
npm start        # production
```

---

## API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET  | `/health` | ❌ | Server health check |
| POST | `/api/user/send-otp` | ❌ | Send OTP to mobile |
| POST | `/api/user/verify-otp` | ❌ | Verify OTP → sets JWT cookie |
| GET  | `/api/user/profile` | ✅ | Get user profile |
| PATCH | `/api/user/profile` | ✅ | Update user name |
| POST | `/api/user/logout` | ✅ | Logout (clears cookie) |

---

## Request / Response Examples

### POST /api/user/send-otp
```json
// Request
{ "mobile": "+919876543210" }

// Response 200
{ "success": true, "message": "OTP sent to +919876543210. Valid for 5 minutes." }

// Response 400
{ "success": false, "message": "Invalid mobile number format. Use +91XXXXXXXXXX" }
```

### POST /api/user/verify-otp
```json
// Request
{ "mobile": "+919876543210", "otp": "482910" }

// Response 200 (also sets cookie: token=<jwt>)
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "mobile": "+919876543210", "name": null, "isVerified": true }
  }
}

// Response 400
{ "success": false, "message": "Invalid OTP. 2 attempt(s) remaining." }

// Response 410
{ "success": false, "message": "OTP expired. Please request a new one." }
```

### PATCH /api/user/profile
```json
// Request (needs cookie)
{ "name": "Rohit Sharma" }

// Response 200
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { "user": { "id": "...", "mobile": "+919876543210", "name": "Rohit Sharma" } }
}
```

---

## Flutter Setup

### 1. Replace lib/services/api_service.dart with flutter_api_service.dart

### 2. Update base URL in api_service.dart
```dart
// Android emulator
static const String _baseUrl = 'http://10.0.2.2:6000/api/user';

// Real device (replace with your PC's local IP)
static const String _baseUrl = 'http://192.168.1.5:6000/api/user';

// iOS simulator
static const String _baseUrl = 'http://127.0.0.1:6000/api/user';
```

### 3. Android permissions in android/app/src/main/AndroidManifest.xml
```xml
<uses-permission android:name="android.permission.INTERNET"/>
<!-- Inside <application> tag: -->
android:usesCleartextTraffic="true"
```

---

## Errors Fixed

| # | Original Error | Fix |
|---|---------------|-----|
| 1 | `.env` missing `JWT_SECRET`, `MONGODB_URI` had wrong key name | Added all required vars |
| 2 | `mongoose` + `prisma` + `pg` all in same project | Removed unused prisma/pg — only mongoose needed |
| 3 | `express@5` has breaking changes | Downgraded to stable `express@4` |
| 4 | Server starts before DB connects | Fixed startup order in `index.js` |
| 5 | No `profile`, `updateProfile`, `logout` routes | Added all routes Flutter needs |
| 6 | CORS missing `credentials: true` | Fixed — required for Flutter cookies |
| 7 | No rate limiting | Added per-route rate limiters |
| 8 | OTP attempts not tracked | Added `otpAttempts` field + max 3 check |
| 9 | No mock OTP mode | `USE_MOCK_OTP=true` prints to console |
| 10 | Flutter `api_service.dart` used wrong routes | Updated to match `/api/user/*` |
