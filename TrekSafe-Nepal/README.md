# 🎓 StudentConnect — IIC Platform

A full-stack social academic platform for Itahari International College students.

## 🚀 Quick Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Cloudinary account

### 1. Database Setup
```bash
# Create PostgreSQL database
createdb studentconnect

# The schema runs automatically on server start
```

### 2. Server Setup
```bash
cd server
npm install
cp .env .env.local  # Edit with your credentials
npm run dev
```

### 3. Client Setup  
```bash
cd client
npm install
npm run dev
```

## 🔑 Default Login Credentials

### Admin
- **Email:** sankalpaparajuli274@gmail.com
- **Password:** Sankalpa123@#

### Students (pre-seeded)
- **Email:** np05cp4a240140@iic.edu.np → **Password:** Student123@#
- **Email:** np05cp4a240373@iic.edu.np → **Password:** Student123@#

## 🌐 URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

## ✨ Features
- 🔐 College-email-only registration (@iic.edu.np)
- 💬 Real-time chat with reactions, emoji, reply, delete
- 👥 Friends, Close Friends, Friend Requests
- 📚 Digital Library (PDF, Video, Notes) with admin approval
- 🎓 Tutor Marketplace with booking system
- 🎙 Discord-like Study Rooms (1.5hr sessions)
- 🎲 Random Chat (College Omegle)
- 🔔 Real-time Notifications
- 🛡 Admin Panel (approve content, ban users, resolve reports)
- 📸 Screenshot alerts
- 🎨 6 Beautiful Themes (Midnight, Aurora, Crimson, Obsidian, Forest, Ocean)
- 🔥 Study streaks and badges
- 📱 QR Code profiles
- 📜 User Agreement/Terms system

## 🛠 Tech Stack
- **Frontend:** React 18, Vite, TailwindCSS, Framer Motion, Zustand
- **Backend:** Node.js, Express, PostgreSQL
- **Real-time:** Socket.io, WebRTC (signaling ready)
- **Storage:** Cloudinary
- **Auth:** JWT + bcrypt

## ⚙️ Environment Variables (server/.env)
```env
PORT=5000
DATABASE_URL=postgresql://user:pass@localhost:5432/studentconnect
JWT_SECRET=your_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
COLLEGE_EMAIL_DOMAIN=iic.edu.np
ADMIN_EMAIL=sankalpaparajuli274@gmail.com
CLIENT_URL=http://localhost:5173
```
