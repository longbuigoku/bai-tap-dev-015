# Bài tập DEV 015-01 — Tái hiện & Khoanh vùng Bug

Dự án Vite (Vanilla JS) minh họa ứng dụng **Mini Shop (Giỏ hàng & Mã giảm giá)** với một bug thực tế (`BUG-015-01`) được giữ nguyên có chủ đích để thực hiện 2 yêu cầu:

1. **Viết lại các bước tái hiện rõ ràng cho 1 bug** (xem [BUG_REPORT.md](./BUG_REPORT.md) hoặc tab *1. Các bước tái hiện* ngay trên giao diện app).
2. **Khoanh vùng nơi nghi ngờ gây lỗi** (xem [BUG_REPORT.md](./BUG_REPORT.md) hoặc tab *2. Khoanh vùng nghi ngờ* ngay trên giao diện app).

## Cài đặt & chạy dự án

```bash
npm install
npm run dev
```

Mở URL do Vite in ra trên terminal (thường là `http://localhost:5173`).

Build kiểm tra production:

```bash
npm run build
npm run preview
```

## Cấu trúc thư mục

```text
bai-tap-dev-015-01/
├── index.html
├── package.json
├── vite.config.js
├── BUG_REPORT.md                  # Báo cáo chi tiết bug & khoanh vùng lỗi
├── README.md
└── src/
    ├── main.js                    # Khởi tạo app & gắn event delegation
    ├── style.css                  # Giao diện responsive
    ├── data/
    │   └── products.js            # Dữ liệu sản phẩm & mã giảm giá
    ├── state/
    │   └── cartStore.js           # [Nghi ngờ #1] Quản lý state giỏ hàng
    ├── utils/
    │   ├── formatCurrency.js      # Định dạng tiền VND
    │   └── pricing.js             # [Nghi ngờ #2] Tính tạm tính, giảm giá, tổng tiền
    └── components/
        ├── ProductList.js         # Danh sách sản phẩm
        ├── CartPanel.js           # Giỏ hàng, nhập mã & cảnh báo trạng thái lỗi
        ├── DebugInspector.js      # Snapshot state & lịch sử action trực tiếp
        └── BugReportPanel.js      # Tóm tắt các bước tái hiện & khoanh vùng trong UI
```

## Vị trí nghi ngờ gây lỗi (tóm tắt)

- **`src/state/cartStore.js` (dòng 63–138):** `updateQuantity()` (dòng 112–127) và `removeItem()` (dòng 129–138) không kiểm tra lại `state.appliedCoupon` sau khi `state.items` thay đổi.
- **`src/utils/pricing.js` (dòng 5–13):** `calculateCartTotals()` (dòng 8, 10) không xác minh lại `subtotal >= appliedCoupon.minOrder` và không chặn giá trị âm cho `total`.
