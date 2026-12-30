export function renderBugReportPanel(activeTab) {
  const isStepsTab = activeTab === 'steps';

  const stepsContent = `
    <div class="report-section">
      <table class="meta-table">
        <tbody>
          <tr>
            <th>Mã bug</th>
            <td><code>BUG-015-01</code></td>
          </tr>
          <tr>
            <th>Tiêu đề</th>
            <td>Mã giảm giá <code>GIAM50K</code> vẫn được áp dụng sau khi giảm số lượng hoặc xóa sản phẩm làm đơn hàng dưới mức tối thiểu (có thể gây tổng tiền âm)</td>
          </tr>
          <tr>
            <th>Mức độ nghiêm trọng</th>
            <td><span class="badge badge-danger">High</span> (sai lệch tiền thanh toán)</td>
          </tr>
          <tr>
            <th>Tần suất tái hiện</th>
            <td>100% (luôn xảy ra)</td>
          </tr>
          <tr>
            <th>Điều kiện tiên quyết</th>
            <td>Giỏ hàng trống, chưa có mã giảm giá nào được áp dụng.</td>
          </tr>
        </tbody>
      </table>

      <div>
        <h3 class="sub-heading">Kịch bản 1 — Áp dụng sai mức giảm giá tối thiểu</h3>
        <ol class="step-list">
          <li>Trong danh sách <strong>Sản phẩm</strong>, nhấn <strong>+ Thêm vào giỏ</strong> ở <em>Áo thun Basic Cotton</em> (150.000đ) <strong>2 lần</strong> → Tạm tính = <strong>300.000đ</strong>.</li>
          <li>Nhập mã <code>GIAM50K</code> (hoặc bấm nút điền nhanh) rồi nhấn <strong>Áp dụng</strong> → Tổng thanh toán = <strong>250.000đ</strong>.</li>
          <li>Trong <strong>Giỏ hàng</strong>, nhấn nút <strong>−</strong> để giảm số lượng <em>Áo thun Basic Cotton</em> từ <strong>2 → 1</strong>.</li>
          <li>Quan sát khung <strong>Giỏ hàng</strong> và <strong>Debug Inspector</strong>: Tạm tính giảm còn <strong>150.000đ</strong> (&lt; 200.000đ), nhưng <code>appliedCoupon</code> vẫn là <code>GIAM50K</code>.</li>
        </ol>
      </div>

      <div class="compare-grid">
        <div class="compare-box compare-expected">
          <h4>Kết quả mong đợi</h4>
          <p>Mã <code>GIAM50K</code> tự động bị gỡ (hoặc không còn được trừ), <code>discount = 0đ</code>, Tổng thanh toán = <strong>150.000đ</strong>, kèm thông báo đơn hàng không còn đủ điều kiện tối thiểu 200.000đ.</p>
        </div>
        <div class="compare-box compare-actual">
          <h4>Kết quả thực tế (Bug)</h4>
          <p>Mã <code>GIAM50K</code> vẫn giữ nguyên, <code>discount = 50.000đ</code>, Tổng thanh toán = <strong>100.000đ</strong>.</p>
        </div>
      </div>

      <div>
        <h3 class="sub-heading">Kịch bản 2 — Biến thể gây tổng thanh toán âm</h3>
        <ol class="step-list">
          <li>Nhấn <strong>Reset giỏ hàng</strong>.</li>
          <li>Thêm 1× <em>Áo thun Basic Cotton</em> (150.000đ), 1× <em>Mũ lưỡi trai Classic</em> (90.000đ), và 1× <em>Tất cổ ngắn (1 đôi)</em> (30.000đ) → Tạm tính = <strong>270.000đ</strong>.</li>
          <li>Áp dụng mã <code>GIAM50K</code> → Tổng thanh toán = <strong>220.000đ</strong>.</li>
          <li>Nhấn nút <strong>Xóa</strong> ở <em>Áo thun Basic Cotton</em> và <em>Mũ lưỡi trai Classic</em>, chỉ giữ lại <em>Tất cổ ngắn</em> (30.000đ).</li>
          <li>Quan sát kết quả: <code>subtotal = 30.000đ</code>, <code>discount = 50.000đ</code>, <code>total = -20.000đ</code> (âm tiền). Nếu xóa hết giỏ hàng, <code>total = -50.000đ</code>.</li>
        </ol>
      </div>
    </div>
  `;

  const isolationContent = `
    <div class="report-section">
      <div>
        <h3 class="sub-heading">1. Luồng xử lý dữ liệu</h3>
        <pre class="flow-diagram">User Action (UI)
  └─▶ cartStore.addItem / applyCoupon / updateQuantity / removeItem
        └─▶ state { items, appliedCoupon }
              └─▶ pricing.calculateCartTotals(items, appliedCoupon)
                    └─▶ { subtotal, discount, total }
                          └─▶ CartPanel &amp; DebugInspector (formatVND)</pre>
      </div>

      <div>
        <h3 class="sub-heading">2. Các module đã kiểm tra và loại trừ</h3>
        <table class="meta-table">
          <thead>
            <tr>
              <th>File</th>
              <th>Nhận định</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>src/data/products.js</code></td>
              <td>Chỉ chứa hằng số <code>PRODUCTS</code> và <code>COUPONS</code>. Giá và <code>minOrder = 200000</code> định nghĩa đúng.</td>
            </tr>
            <tr>
              <td><code>src/utils/formatCurrency.js</code></td>
              <td>Chỉ gọi <code>Intl.NumberFormat('vi-VN')</code> để định dạng hiển thị, không làm biến đổi số gốc.</td>
            </tr>
            <tr>
              <td><code>src/components/ProductList.js</code><br/><code>src/components/CartPanel.js</code></td>
              <td>Chỉ render từ snapshot state và phát event. Debug Inspector cho thấy dữ liệu sai ngay trong <code>state</code> trước khi render.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div>
        <h3 class="sub-heading">3. Hai vị trí nghi ngờ gây lỗi</h3>

        <div class="suspect-card" style="margin-bottom: 10px;">
          <h4>Nghi ngờ chính (#1) — Thiếu tái kiểm tra điều kiện mã khi giỏ hàng thay đổi</h4>
          <span class="suspect-path">src/state/cartStore.js · dòng 63–138</span>
          <p><strong>Quan sát:</strong> Điều kiện <code>subtotal &lt; coupon.minOrder</code> chỉ được kiểm tra 1 lần trong <code>applyCoupon()</code> (dòng 85–97).</p>
          <p><strong>Điểm hở:</strong> Trong <code>updateQuantity()</code> (dòng 112–127, trước <code>notify()</code> dòng 126) và <code>removeItem()</code> (dòng 129–138, trước <code>notify()</code> dòng 137), sau khi <code>state.items</code> bị thay đổi, hệ thống không kiểm tra lại hoặc gỡ <code>state.appliedCoupon</code>.</p>
        </div>

        <div class="suspect-card secondary">
          <h4>Nghi ngờ phụ (#2) — Tính chiết khấu và tổng tiền không có lớp bảo vệ</h4>
          <span class="suspect-path">src/utils/pricing.js · dòng 5–13</span>
          <p><strong>Quan sát:</strong> Trong <code>calculateCartTotals()</code>:</p>
          <p>• Dòng 8: <code>const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;</code> — cộng thẳng mức giảm mà không xác minh <code>subtotal &gt;= appliedCoupon.minOrder</code>.</p>
          <p>• Dòng 10: <code>const total = subtotal - discount;</code> — không chặn biên dưới <code>0</code> (ví dụ <code>Math.max(0, ...)</code>), dẫn tới số âm khi <code>discount &gt; subtotal</code>.</p>
        </div>
      </div>

      <div class="message-box message-info" style="margin-bottom: 0;">
        <strong>Ghi chú:</strong> Báo cáo chi tiết dạng tài liệu cũng được lưu tại <code>BUG_REPORT.md</code> trong thư mục gốc dự án. Trong bài tập này, bug được giữ nguyên có chủ đích để kiểm chứng việc tái hiện.
      </div>
    </div>
  `;

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Báo cáo Bug &amp; Khoanh vùng lỗi</h2>
          <p class="card-subtitle">Tài liệu hóa trực tiếp ngay trong ứng dụng Vite</p>
        </div>
      </div>

      <div class="report-tabs" role="tablist">
        <button
          type="button"
          class="tab-btn ${isStepsTab ? 'active' : ''}"
          role="tab"
          aria-selected="${isStepsTab}"
          data-action="switch-tab"
          data-tab="steps"
        >1. Các bước tái hiện</button>
        <button
          type="button"
          class="tab-btn ${!isStepsTab ? 'active' : ''}"
          role="tab"
          aria-selected="${!isStepsTab}"
          data-action="switch-tab"
          data-tab="isolation"
        >2. Khoanh vùng nghi ngờ</button>
      </div>

      ${isStepsTab ? stepsContent : isolationContent}
    </section>
  `;
}
