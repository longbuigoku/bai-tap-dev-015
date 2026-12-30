# Báo cáo Bug — `BUG-015-01`

> **Lưu ý:** Trong phạm vi bài tập `bai-tap-dev-015-01`, lỗi được **giữ nguyên có chủ đích** trong mã nguồn để người đánh giá có thể trực tiếp chạy dự án Vite và tái hiện lại toàn bộ các bước bên dưới.

---

## Phần 1: Mô tả & Các bước tái hiện rõ ràng

### Thông tin chung

| Thuộc tính | Giá trị |
| --- | --- |
| **Mã bug** | `BUG-015-01` |
| **Tiêu đề** | Mã giảm giá `GIAM50K` vẫn được áp dụng sau khi giảm số lượng hoặc xóa sản phẩm làm tạm tính thấp hơn mức tối thiểu (dẫn tới sai tiền thanh toán, thậm chí âm tiền) |
| **Mức độ nghiêm trọng** | High (ảnh hưởng trực tiếp đến số tiền khách hàng thanh toán) |
| **Tần suất tái hiện** | 100% (tái hiện ổn định mọi lần thực hiện) |
| **Phạm vi ảnh hưởng** | Luồng giỏ hàng & áp dụng mã giảm giá (`Mini Shop`) |

### Môi trường & Điều kiện tiên quyết

- Chạy ứng dụng locally bằng `npm install` và `npm run dev` (Vite + Vanilla JS).
- Trình duyệt bất kỳ (Chrome/Edge/Firefox/Safari phiên bản mới).
- Giỏ hàng đang trống (`items = []`), chưa áp dụng mã giảm giá (`appliedCoupon = null`). Nếu trước đó đã thao tác, nhấn **Reset giỏ hàng**.

---

### Kịch bản 1 — Mã giảm giá vẫn có hiệu lực khi tạm tính tụt dưới mức tối thiểu

**Các bước tái hiện:**

1. Trong danh sách **Sản phẩm**, nhấn **+ Thêm vào giỏ** ở sản phẩm **Áo thun Basic Cotton** (`150.000đ`) **2 lần**.
   - Kiểm tra nhanh: `totals.subtotal` = `300.000đ`.
2. Ở ô nhập mã giảm giá, nhập `GIAM50K` (mã giảm `50.000đ`, điều kiện đơn tối thiểu `200.000đ`) hoặc bấm nút điền nhanh `GIAM50K`, sau đó nhấn **Áp dụng**.
   - Kiểm tra nhanh: hiển thị thông báo áp dụng thành công, `totals.discount` = `50.000đ`, `totals.total` = `250.000đ`.
3. Trong khu vực **Giỏ hàng**, nhấn nút **−** ở dòng **Áo thun Basic Cotton** để giảm số lượng từ **2** xuống **1**.
4. Quan sát khung **Tổng thanh toán** và **Debug Inspector**.

**Kết quả mong đợi:**
- Vì `subtotal` còn `150.000đ` (< `minOrder` là `200.000đ`), mã `GIAM50K` phải tự động bị gỡ (hoặc không được áp dụng giảm giá).
- `appliedCoupon` = `null` (hoặc trạng thái không hợp lệ).
- `discount` = `0đ`.
- `total` = `150.000đ`.
- Có thông báo nhắc người dùng rằng mã `GIAM50K` không còn đủ điều kiện tối thiểu.

**Kết quả thực tế (Bug):**
- `subtotal` = `150.000đ` (< `200.000đ`).
- `appliedCoupon` vẫn giữ nguyên là `GIAM50K`.
- `discount` vẫn bị trừ `50.000đ`.
- `total` = **`100.000đ`** (sai lệch `50.000đ` so với mong đợi).

---

### Kịch bản 2 — Biến thể gây tổng thanh toán bị âm

**Các bước tái hiện:**

1. Nhấn **Reset giỏ hàng** để quay về trạng thái ban đầu.
2. Thêm lần lượt:
   - 1× **Áo thun Basic Cotton** (`150.000đ`)
   - 1× **Mũ lưỡi trai Classic** (`90.000đ`)
   - 1× **Tất cổ ngắn (1 đôi)** (`30.000đ`)
   - Kiểm tra nhanh: `totals.subtotal` = `270.000đ`.
3. Nhập `GIAM50K` và nhấn **Áp dụng**.
   - Kiểm tra nhanh: `totals.discount` = `50.000đ`, `totals.total` = `220.000đ`.
4. Nhấn nút **Xóa** ở dòng **Áo thun Basic Cotton** và nút **Xóa** ở dòng **Mũ lưỡi trai Classic** (chỉ giữ lại **Tất cổ ngắn** `30.000đ`).
5. Quan sát khung **Tổng thanh toán** và **Debug Inspector**.

**Kết quả mong đợi:**
- Khi xóa sản phẩm khiến `subtotal` (`30.000đ`) < `200.000đ`, mã `GIAM50K` bị gỡ.
- `discount` = `0đ`, `total` = `30.000đ`.
- Tổng thanh toán trong mọi trường hợp không bao giờ nhỏ hơn `0đ`.

**Kết quả thực tế (Bug):**
- `subtotal` = `30.000đ`.
- `appliedCoupon` vẫn là `GIAM50K`, `discount` = `50.000đ`.
- `total` = **`-20.000đ`** (giá trị âm!).
- *(Mở rộng)* Nếu xóa nốt **Tất cổ ngắn**, giỏ hàng trống (`subtotal = 0đ`) nhưng `total` = **`-50.000đ`**.

### Dữ liệu quan sát trong Debug Inspector (Kịch bản 2)

```text
Action log (mới nhất ở trên):
- REMOVE_ITEM  Xóa "Mũ lưỡi trai Classic" khỏi giỏ hàng
- REMOVE_ITEM  Xóa "Áo thun Basic Cotton" khỏi giỏ hàng
- APPLY_COUPON Áp dụng GIAM50K (tạm tính 270.000đ)
- ADD_ITEM     Thêm "Tất cổ ngắn (1 đôi)" (x1)
- ADD_ITEM     Thêm "Mũ lưỡi trai Classic" (x1)
- ADD_ITEM     Thêm "Áo thun Basic Cotton" (x1)

Snapshot sau thao tác:
- totals.subtotal : 30.000 ₫
- appliedCoupon   : GIAM50K (min 200.000 ₫)
- totals.discount : 50.000 ₫
- totals.total    : -20.000 ₫
```

---

## Phần 2: Khoanh vùng nơi nghi ngờ gây lỗi

### 1. Sơ đồ luồng dữ liệu

```text
User Action (UI: ProductList / CartPanel)
  └─▶ src/main.js (event delegation)
        └─▶ src/state/cartStore.js
              ├── addItem(productId)
              ├── applyCoupon(rawCode)
              ├── updateQuantity(productId, delta)
              └── removeItem(productId)
                    └─▶ state { items, appliedCoupon }
                          └─▶ src/utils/pricing.js :: calculateCartTotals(items, appliedCoupon)
                                └─▶ { subtotal, discount, total }
                                      └─▶ CartPanel.js & DebugInspector.js
                                            └─▶ src/utils/formatCurrency.js :: formatVND()
```

### 2. Quá trình loại trừ các module không liên quan

| Module | Vai trò | Kết luận khoanh vùng |
| --- | --- | --- |
| `src/data/products.js` | Chứa dữ liệu tĩnh `PRODUCTS` và `COUPONS` | **Loại trừ.** Giá sản phẩm và điều kiện `GIAM50K.minOrder = 200000`, `discountAmount = 50000` được khai báo chính xác. |
| `src/utils/formatCurrency.js` | Định dạng số tiền sang chuỗi VND | **Loại trừ.** Chỉ gọi `Intl.NumberFormat('vi-VN')`, không thay đổi dấu hoặc giá trị số gốc. |
| `src/components/ProductList.js` | Hiển thị danh sách sản phẩm và nút thêm vào giỏ | **Loại trừ.** Chỉ phát event `add-item` kèm `productId`. |
| `src/components/CartPanel.js` | Render giỏ hàng, ô coupon và tổng tiền từ state | **Loại trừ.** Debug Inspector chứng minh dữ liệu `appliedCoupon`, `discount`, `total` đã sai ngay ở tầng state/pricing trước khi truyền xuống UI. |
| `src/main.js` | Điều phối event DOM tới `cartStore` và render lại | **Loại trừ.** Gọi đúng phương thức tương ứng của store cho từng action. |

### 3. Hai vị trí nghi ngờ chính gây lỗi

#### Nghi ngờ #1 (Nguyên nhân gốc rễ chính) — `src/state/cartStore.js` (dòng 63–138)

- **Vị trí cụ thể:**
  - `applyCoupon(rawCode)` (dòng `63–110`): điều kiện `if (subtotal < coupon.minOrder)` **chỉ được kiểm tra duy nhất tại dòng `85–97`**, tức thời điểm người dùng nhấn nút **Áp dụng**.
  - `updateQuantity(productId, delta)` (dòng `112–127`): cập nhật số lượng hoặc xóa item khi `nextQuantity <= 0`, sau đó gọi `notify()` ở **dòng `126`** mà **không tái kiểm tra `state.appliedCoupon`**.
  - `removeItem(productId)` (dòng `129–138`): lọc bỏ item khỏi `state.items`, sau đó gọi `notify()` ở **dòng `137`** mà **không tái kiểm tra `state.appliedCoupon`**.
- **Giả thuyết nguyên nhân:** `state.appliedCoupon` bị phụ thuộc vào kết quả kiểm tra tại thời điểm quá khứ (thời điểm nhập mã) nhưng không bị vô hiệu hóa khi điều kiện nền (`subtotal`) thay đổi sau các thao tác giảm số lượng hoặc xóa sản phẩm.

#### Nghi ngờ #2 (Thiếu lớp phòng thủ khi tính tiền) — `src/utils/pricing.js` (dòng 5–13)

- **Vị trí cụ thể:**
  - Hàm `calculateSubtotal(items)` (dòng `1–3`) tính tổng tiền hàng chính xác → loại trừ phần tính `subtotal`.
  - Hàm `calculateCartTotals(items, appliedCoupon)` (dòng `5–13`):
    - **Dòng `8`:** `const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;` — luôn trả về `discountAmount` nếu có `appliedCoupon`, không kiểm tra lại `subtotal >= appliedCoupon.minOrder`.
    - **Dòng `10`:** `const total = subtotal - discount;` — trừ trực tiếp mà không chặn biên dưới `0` (ví dụ `Math.max(0, subtotal - discount)`), khiến `total` có thể âm khi `discount > subtotal`.
- **Giả thuyết nguyên nhân:** Ngay cả khi `cartStore` quên gỡ mã không hợp lệ, tầng tính toán `pricing.js` vẫn không có cơ chế bảo vệ invariant (`discount = 0` khi không đạt `minOrder` và `total >= 0`).

### 4. Các điểm cần xác minh thêm trước khi sửa lỗi (chưa sửa trong bài tập)

1. Xác nhận quy tắc nghiệp vụ mong muốn khi `subtotal` tụt xuống dưới `minOrder`:
   - **Tự động gỡ mã** khỏi `state.appliedCoupon` và hiện thông báo cho người dùng, hay
   - **Giữ mã ở trạng thái tạm khóa** (`discount = 0`) để tự động áp dụng lại nếu người dùng tăng số lượng đạt `minOrder`?
2. Xác nhận liệu có hành động nào khác làm giảm `subtotal` trong tương lai (ví dụ: hết hàng, đổi biến thể giá rẻ hơn, đồng bộ lại giỏ hàng từ backend) để gom logic kiểm tra về một helper dùng chung trong `cartStore.js` hoặc `pricing.js`.
3. Xác nhận có cần unit test riêng cho `calculateCartTotals` và `cartStore` covering các biên: `subtotal === minOrder`, `subtotal < minOrder`, `discount > subtotal`, và giỏ hàng rỗng.
