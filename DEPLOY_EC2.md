# Hướng Dẫn Triển Khai TripBuddy Lên AWS EC2

Tài liệu này hướng dẫn chi tiết từng bước đưa hệ thống **TripBuddy (Gồm Frontend React, Admin Dashboard và Backend Node.js Server)** lên máy chủ ảo **AWS EC2**.

---

## 1. Kiến Trúc Hệ Thống Đã Được Tách

| Thành phần | Công nghệ | Cổng (Port) mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| **Backend API** | Node.js + Express | `5000` | Xử lý CRUD chuyến đi, AI Gemini, duyệt đặt phòng/xe, proxy bảo mật key |
| **Frontend User** | React (Vite) | `5173` (hoặc Nginx `80`) | Ứng dụng lập kế hoạch du lịch cho người dùng |
| **Admin Portal** | React (Vite) | `5174` (hoặc Nginx `80/admin`) | Bảng quản trị duyệt đơn đặt phòng và đặt xe |

---

## 2. Bước 1: Tạo Máy Chủ AWS EC2

1. Đăng nhập vào **AWS Console** -> Vào dịch vụ **EC2**.
2. Chọn **Launch Instance**:
   - **Name:** `TripBuddy-Server`
   - **OS:** `Ubuntu Server 24.04 LTS` (hoặc 22.04 LTS) - Hỗ trợ gói Free Tier.
   - **Instance type:** `t2.micro` hoặc `t3.micro` (Free Tier eligible).
   - **Key pair:** Chọn key pair có sẵn hoặc tạo mới (ví dụ `tripbuddy-key.pem`) và tải về máy.
3. **Cấu hình Security Group (Tường lửa):**
   Mở các cổng (Inbound Rules):
   - **SSH (Port 22):** `My IP` (hoặc `0.0.0.0/0`)
   - **HTTP (Port 80):** `0.0.0.0/0` (để truy cập web qua trình duyệt)
   - **Custom TCP (Port 5000):** `0.0.0.0/0` (Backend API)
   - **Custom TCP (Port 5173):** `0.0.0.0/0` (Frontend Client)
   - **Custom TCP (Port 5174):** `0.0.0.0/0` (Admin Portal)
4. Nhấn **Launch Instance**.

---

## 3. Bước 2: Kết Nối Vào EC2 Qua SSH

Mở terminal trên máy tính của bạn (nơi lưu file `.pem`):

```bash
chmod 400 tripbuddy-key.pem # (Nếu dùng Linux / MacOS / Git Bash)
ssh -i tripbuddy-key.pem ubuntu@<PUBLIC_IP_EC2>
```
*(Thay `<PUBLIC_IP_EC2>` bằng Public IPv4 của máy EC2 vừa tạo)*

---

## 4. Bước 3: Cài Đặt Môi Trường Trên EC2

Chạy các lệnh sau trên terminal của EC2:

```bash
# Cập nhật hệ thống
sudo apt update && sudo apt upgrade -y

# Cài đặt Node.js 22 & Git
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git build-essential nginx

# Kiểm tra phiên bản
node -v
npm -v

# Cài đặt PM2 (Process Manager để ứng dụng luôn chạy ngầm kể cả khi tắt SSH)
sudo npm install -g pm2
```

---

## 5. Bước 4: Lấy Code Về EC2 & Cài Đặt

```bash
# 1. Clone code từ GitHub của bạn
git clone https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
cd TripBuddy

# 2. Chuyển sang nhánh bạn muốn deploy (ví dụ vy/nhanhsuaBE)
git checkout vy/nhanhsuaBE

# 3. Cài đặt dependencies cho Backend Server
cd server
npm install
cd ..

# 4. Cài đặt dependencies và build Frontend
npm install
npm run build

# 5. Cài đặt dependencies và build Admin
npm --prefix admin install
npm run build:admin
```

---

## 6. Bước 5: Cấu Hình Biến Môi Trường (.env)

Tạo file `server/.env` trên EC2:
```bash
nano server/.env
```
Dán nội dung cấu hình vào:
```env
PORT=5000
NODE_ENV=production
GEMINI_API_KEY=AIzaSyDvYawhZtv2OtNItzWuxaabeZhcr6qcUiQ
GEOAPIFY_API_KEY=478576be500e433b85ceab85c963fa47
ADMIN_USER=admin
ADMIN_PASSWORD=12345
FIREBASE_API_KEY=AIzaSyD3pkhFjDPVBu3p6bkR6mtuYGO_mHQJZJ8
FIREBASE_AUTH_DOMAIN=tripbuddy-b8b55.firebaseapp.com
FIREBASE_PROJECT_ID=tripbuddy-b8b55
FIREBASE_STORAGE_BUCKET=tripbuddy-b8b55.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=173960925679
FIREBASE_APP_ID=1:173960925679:web:f4a1b6329ab457f877261a
```
*(Bấm `Ctrl + O` -> `Enter` để lưu, `Ctrl + X` để thoát).*

---

## 7. Bước 6: Khởi Chạy Hệ Thống

### Cách 1: Sử Dụng PM2 (Khuyên dùng - Đơn giản nhất)

Khởi động các dịch vụ:
```bash
# Chạy backend server
pm2 start server/src/index.js --name "tripbuddy-backend"

# Chạy frontend client preview
pm2 start "npm run preview -- --host 0.0.0.0 --port 5173" --name "tripbuddy-frontend"

# Chạy admin preview
pm2 start "npm --prefix admin run preview" --name "tripbuddy-admin"

# Cấu hình tự khởi động lại khi reboot EC2
pm2 save
pm2 startup
```

Kiểm tra trạng thái:
```bash
pm2 list
pm2 logs
```

Lúc này, bạn có thể truy cập trực tiếp bằng trình duyệt qua IP của EC2:
* **Frontend User:** `http://<PUBLIC_IP_EC2>:5173`
* **Admin Dashboard:** `http://<PUBLIC_IP_EC2>:5174`
* **Backend API Health:** `http://<PUBLIC_IP_EC2>:5000/api/health`

---

### Cách 2: Sử Dụng Nginx Reverse Proxy (Cổng 80 tiêu chuẩn)

Nếu muốn người dùng truy cập trực tiếp qua cổng 80 không cần gõ `:5173`:

1. Copy file cấu hình Nginx:
```bash
sudo cp nginx-tripbuddy.conf /etc/nginx/sites-available/tripbuddy
sudo ln -s /etc/nginx/sites-available/tripbuddy /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
```

2. Copy code build vào thư mục `/var/www/tripbuddy`:
```bash
sudo mkdir -p /var/www/tripbuddy
sudo cp -r dist /var/www/tripbuddy/
sudo mkdir -p /var/www/tripbuddy/admin
sudo cp -r admin/dist /var/www/tripbuddy/admin/
```

3. Khởi động lại Nginx:
```bash
sudo nginx -t
sudo systemctl restart nginx
```

Bây giờ bạn truy cập thẳng bằng:
* `http://<PUBLIC_IP_EC2>/` -> Frontend User
* `http://<PUBLIC_IP_EC2>/admin` -> Admin Portal
* `http://<PUBLIC_IP_EC2>/api/health` -> Backend API

---

## 8. Các Lệnh Hữu Ích Khi Quản Lý Trên EC2

* Xem log backend thời gian thực: `pm2 logs tripbuddy-backend`
* Khởi động lại backend khi sửa code: `pm2 restart tripbuddy-backend`
* Dừng toàn bộ: `pm2 stop all`
* Kiểm tra tài nguyên RAM/CPU: `pm2 monit` hoặc `htop`
