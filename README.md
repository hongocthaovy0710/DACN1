# TripBuddy Project Structure

Dự án được phân tách thành 2 phần chính: **`client`** (Frontend người dùng) và **`backend`** (Backend Server tích hợp trang Admin).

```text
DACN1/
├── client/                         # React/Vite giao diện người dùng
│   ├── src/
│   │   ├── pages/                  # Màn hình tương ứng với các route
│   │   ├── features/
│   │   │   ├── auth/               # Form, xác minh email, hook đăng nhập
│   │   │   ├── home/               # Nội dung trang chủ
│   │   │   ├── trips/              # Lịch trình, tạo/chia sẻ/theo dõi chuyến đi
│   │   │   ├── hotels/             # Thẻ khách sạn, form và hook đặt phòng
│   │   │   ├── transport/          # Điểm đón, form và lịch sử đặt xe
│   │   │   ├── budget/             # Lập ngân sách
│   │   │   └── food/               # Dữ liệu và gợi ý ăn uống
│   │   ├── components/
│   │   │   ├── layout/             # Header dùng chung
│   │   │   └── ui/                 # Button, Dialog, Input, ...
│   │   ├── hooks/                  # Hook dùng cho nhiều chức năng
│   │   ├── services/               # Firebase Auth, HTTP API, tìm địa điểm/ảnh
│   │   └── utils/                  # Ngày, tọa độ, chi phí, xuất HTML để in
│   └── test/                       # Kiểm thử xác thực frontend
├── backend/
│   ├── src/                        # config, routes, middleware, controllers, services
│   ├── test/                       # Kiểm thử API và quyền truy cập
│   └── admin/                      # React/Vite admin, backend phục vụ tại /admin
│       └── src/
│           ├── pages/              # Đăng nhập, khách hàng, địa điểm
│           ├── components/         # layout, dashboard, bookings, common
│           ├── hooks/              # Dữ liệu, bộ lọc, thao tác dashboard
│           ├── services/           # HTTP API và phiên admin
│           └── utils/              # Định dạng và đọc dữ liệu chuyến đi
├── CLASS_DIAGRAM.md
├── package.json                    # Lệnh chạy, build, lint và test điều phối
└── README.md
```

Component chỉ phục vụ một chức năng được đặt trong `features/<chức năng>/components`. Hook xử lý state/API nằm cạnh component trong `hooks`; dữ liệu mẫu và phép tính riêng nằm trong `data` và `utils`. `components/ui` giữ các thành phần giao diện nền tảng, `components/layout` giữ bố cục dùng chung. Các trang trong `pages` ghép những phần này thành màn hình.

Mỗi ứng dụng có `package.json` và lockfile riêng; package ở thư mục gốc chỉ điều phối lệnh, chưa sử dụng npm workspaces. Giữ nguyên vị trí `client/`, `backend/`, `backend/admin/` nên các lệnh chạy/build và đường dẫn phục vụ `/admin` được giữ nguyên. Khi cài mới, dùng `npm ci --prefix client`, `npm ci --prefix backend`, `npm ci --prefix backend/admin`.

---

## Cách chạy dự án

### Cấu hình xác thực và bảo mật

- Cài dependencies bằng `npm ci --prefix backend`, `npm ci --prefix client` và `npm ci --prefix backend/admin`.
- Tham khảo `backend/.env.example` và `client/.env.example`. Backend cần `ADMIN_USER` và `ADMIN_PASSWORD` riêng, ít nhất 12 ký tự. Mật khẩu mặc định cũ không còn hoạt động; không đặt mật khẩu admin trong biến `VITE_*`.
- Bật **Email/Password** và **Google** tại Firebase Authentication → Sign-in method. Tại Authentication → Settings → Authorized domains, thêm `localhost` khi chạy local và domain frontend khi triển khai. Mở ứng dụng bằng `http://localhost:5173`; nếu dùng `127.0.0.1`, cần cho phép domain đó riêng. Hướng dẫn: https://firebase.google.com/docs/auth/web/password-auth và https://firebase.google.com/docs/auth/web/google-signin
- Form đăng nhập có đăng ký email/mật khẩu, đăng nhập, quên mật khẩu, gửi lại email xác minh và đăng nhập Google. Tài khoản email mới phải xác minh email trước khi tạo/xem chuyến đi; mở email xác minh rồi bấm **Tôi đã xác minh email** trong ứng dụng. Chỉ profile hiển thị được lưu trong localStorage, không lưu mật khẩu.
- Đăng nhập Google dùng `signInWithPopup` của Firebase và OAuth client cấu hình trong Google provider của Firebase. Không còn phụ thuộc `VITE_GOOGLE_AUTH_CLIENT_ID` hoặc lớp Google OAuth riêng trong frontend. Nếu cấu hình Google provider sai, sửa tại Firebase Authentication → Sign-in method → Google → Web SDK configuration, đối chiếu OAuth Web client của cùng project. Client cố định cổng 5173; nếu cổng bận, dừng tiến trình Vite cũ rồi chạy lại.
- Backend xác minh Firebase ID token và email đã xác minh; dữ liệu profile trong localStorage chỉ dùng hiển thị. Chuyến đi mới lưu UID, chuyến đi cũ được đối chiếu email đã xác minh.
- Phiên admin hết hạn sau 8 giờ, bị thu hồi khi đăng xuất và mất khi backend khởi động lại. Bộ nhớ phiên và giới hạn đăng nhập hiện dành cho một tiến trình backend; nếu chạy nhiều instance cần chuyển sang kho phiên dùng chung.
- Client và admin khi chạy Vite sẽ proxy `/api` tới `localhost:5000`. Khi triển khai, cấu hình reverse proxy `/api` tới backend hoặc đặt `VITE_API_BASE_URL` thành URL **HTTPS** rồi build lại. Không gửi mật khẩu/token qua HTTP công khai.
- Client truy cập dữ liệu qua backend. Kiểm tra Firestore Security Rules của project đang triển khai để chặn đọc/ghi trực tiếp từ trình duyệt; Firebase Admin SDK trên backend không phụ thuộc các rules này.
- Link chia sẻ chỉ công khai lựa chọn chuyến đi và lịch trình AI; email, booking, ngân sách chi tiết và ghi chú cá nhân được giữ riêng. Thanh toán hiện hỗ trợ trả sau/trả tại khách sạn, chưa tích hợp cổng thanh toán.

### Kiểm thử

Chạy `npm test` từ thư mục gốc với Node.js 24 trở lên để chạy cả `client/test` và `backend/test`; có thể chạy riêng bằng `npm --prefix client test` hoặc `npm --prefix backend test`. Bộ kiểm thử dùng Firebase/Gemini giả và HTTP localhost, không sử dụng khóa hoặc dữ liệu thật. Có kiểm thử đăng ký, đăng nhập email/Google, gửi lại xác minh, đặt lại mật khẩu và không cho tài khoản chưa xác minh sử dụng API. Kiểm tra thêm giao diện bằng `npm --prefix client run lint`, `npm run build:client`, `npm run build:admin`.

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
