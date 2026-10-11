# TripBuddy Project Structure

Dự án đã được phân tách rõ ràng thành các module độc lập theo mô hình Client-Server.

```text
DACN1/
├── backend/            # Backend REST API Server (Node.js / Express)
│   ├── src/
│   │   ├── config/     # Cấu hình Firebase Admin SDK
│   │   ├── controllers/# Xử lý logic API (Trip, Admin)
│   │   ├── routes/     # Định tuyến API (/api/trips, /api/admin)
│   │   ├── services/   # Gemini AI Service
│   │   └── index.js    # Entrypoint server (Cổng 5000)
│   ├── .env            # Biến môi trường Backend (API keys, ports)
│   ├── serviceAccountKey.json # Private key kết nối Firebase Firestore
│   └── package.json
│
├── client/             # Frontend Ứng dụng người dùng (React 19 + Vite)
│   ├── src/            # Mã nguồn giao diện chính
│   │   ├── services/   # api.js kết nối đến Backend
│   │   └── ...
│   ├── .env.local      # Cấu hình API URL, Google Auth, Geoapify
│   └── package.json
│
├── admin/              # Frontend Quản trị viên (React 19 + Vite)
│   ├── src/            # Mã nguồn giao diện quản trị
│   │   ├── services/   # adminApi.js kết nối đến Backend
│   │   └── ...
│   └── package.json
│
├── package.json        # Workspace Scripts điều phối dự án
└── README.md
```

---

## Cách chạy dự án

Từ thư mục gốc `DACN1`, bạn có thể sử dụng các lệnh sau:

### 1. Chạy Backend Server (Cổng 5000)
```bash
npm run dev:backend
```

### 2. Chạy Frontend Client (Cổng 5173)
```bash
npm run dev:client
```

### 3. Chạy Frontend Admin (Cổng 5174)
```bash
npm run dev:admin
```

---

## Build dự án (Deploy EC2 / Production)
```bash
npm run build:client   # Build ra client/dist
npm run build:admin    # Build ra admin/dist
npm run start:backend  # Chạy server ở chế độ production
```
