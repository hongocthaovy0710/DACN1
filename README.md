# TripBuddy Project Structure

Dự án được phân tách thành 2 phần chính: **`client`** (Frontend người dùng) và **`backend`** (Backend Server tích hợp trang Admin).

```text
DACN1/
├── backend/            # 🚀 Backend REST API Server + Admin Portal (Port 5000)
│   ├── admin/          # 🛡️ Source Frontend Admin (Vite + React)
│   │   ├── dist/       # Bản build tĩnh của Admin
│   │   ├── src/        # Code giao diện quản trị
│   │   └── package.json
│   ├── src/
│   │   ├── config/     # Cấu hình Firebase Admin SDK (Firestore)
│   │   ├── controllers/# API Controllers (tripController, adminController)
│   │   ├── routes/     # API Routes (/api/trips, /api/admin)
│   │   ├── services/   # Gemini AI Service
│   │   └── index.js    # Express Server (Serve API + /admin UI)
│   ├── serviceAccountKey.json # Private key kết nối Firestore
│   ├── .env            # Cấu hình Backend & API Keys
│   └── package.json
│
├── client/             # 💻 Frontend Ứng dụng người dùng (Port 5173)
│   ├── src/            # Giao diện người dùng
│   ├── .env.local      # Cấu hình API URL
│   └── package.json
│
├── package.json        # Root scripts điều phối
└── README.md
```

---

## Cách chạy dự án

Từ thư mục gốc `DACN1`:

### 1. Chạy Backend (Bao gồm cả API và Admin UI)
```bash
npm run dev:backend
```
* **REST API:** `http://localhost:5000/api`
* **Admin Portal:** `http://localhost:5000/admin`

*(Nếu đang phát triển giao diện Admin với HMR Hot-reload: `npm run dev:admin` tại port 5174).*

### 2. Chạy Frontend Client (Người dùng)
```bash
npm run dev:client
```
* **Client App:** `http://localhost:5173`

---

## Build dự án (Deploy EC2 / Production)
```bash
npm run build:admin    # Build giao diện Admin vào backend/admin/dist
npm run build:client   # Build giao diện Client vào client/dist
npm run start:backend  # Chạy Backend (tự động phục vụ cả API và Admin UI)
```
