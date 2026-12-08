# My AI Studio — UncensoredLLM Webchat

Webchat tiếng Việt chạy trên điện thoại và máy tính. Frontend tĩnh + Vercel serverless API proxy. API key chỉ nằm ở biến môi trường phía server.

## 1. Chuẩn bị

- Tài khoản GitHub
- Tài khoản Vercel
- API key UncensoredLLM
- Model ID hoặc preset ID từ trang Models/Presets của UncensoredLLM

API base URL: `https://api.uncensoredllm.ai/v1`  
Chat endpoint: `https://api.uncensoredllm.ai/v1/chat/completions`

## 2. Đưa mã nguồn lên GitHub

1. Tải ZIP và giải nén.
2. Tạo repository mới trên GitHub.
3. Upload toàn bộ nội dung thư mục vào repository (không upload file ZIP).
4. Commit các file.

## 3. Deploy bằng Vercel

GitHub Pages chỉ phục vụ frontend tĩnh, không chạy được API proxy bảo mật. Vì vậy hãy dùng Vercel để deploy repository:

1. Mở https://vercel.com/ và đăng nhập bằng GitHub.
2. Chọn **Add New → Project**.
3. Import repository vừa tạo.
4. Framework Preset: **Other**. Không cần Build Command; Output Directory để mặc định/trống.
5. Trong Environment Variables, thêm:
   - Name: `UNCENSOREDLLM_API_KEY`
   - Value: API key của bạn, dạng `sk-ullm-live-...`
6. Deploy.
7. Mở website Vercel cấp và nhấn biểu tượng bánh răng → Cài đặt mô hình.
8. Nhập chính xác Model ID hoặc Preset ID. Ví dụ model mặc định `glm-5.3-uncensored`; nếu dùng preset, nhập ID preset đúng như console/tài liệu hiển thị.

Sau khi thay đổi Environment Variables, redeploy để áp dụng.

## 4. Chạy thử trên máy tính

Cài Node.js và Vercel CLI, sau đó:

```bash
npm install -g vercel
vercel login
cp .env.example .env
```

Mở `.env`, thay giá trị mẫu bằng API key thật. Không chia sẻ file này và không commit nó.

```bash
vercel dev
```

Mở URL local mà Vercel CLI hiển thị.

## 5. An toàn

- Không bao giờ đặt API key trong `app.js`, `index.html`, `style.css` hoặc biến `VITE_*`.
- Không commit `.env`.
- Nếu key bị lộ, thu hồi key đó trong console và tạo key mới.
- Đặt spending limit cho key nếu console hỗ trợ.
- Chat history được lưu trong localStorage của trình duyệt. Xóa dữ liệu trang web sẽ xóa lịch sử.
- Backend mẫu không lưu hội thoại trên server.
- Không nhập mật khẩu, thông tin thanh toán hoặc dữ liệu cá nhân nhạy cảm vào chat.

## 6. Lỗi thường gặp

- `401`: API key sai, đã bị thu hồi hoặc chưa được cấu hình trên Vercel.
- `402`: số dư hoặc giới hạn chi tiêu không đủ.
- `404 model_not_found`: model/preset ID không đúng.
- `500 Server chưa cấu hình...`: thiếu biến môi trường `UNCENSOREDLLM_API_KEY`; thêm biến và redeploy.
- `405`: endpoint chỉ nhận POST; giao diện web gọi đúng endpoint `/api/chat`.

## Ghi chú

Đây là bản starter tối giản, chưa có streaming token, đăng nhập người dùng, đồng bộ lịch sử đa thiết bị hoặc giới hạn quota theo từng người dùng. Nếu triển khai công khai, hãy bổ sung authentication và rate limiting trước khi chia sẻ rộng rãi.
