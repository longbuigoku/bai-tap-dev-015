import { formatVND } from '../utils/formatCurrency.js';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function renderDebugInspector(state) {
  const { appliedCoupon, totals, logs } = state;
  const isInvalidCoupon =
    Boolean(appliedCoupon) && totals.subtotal < appliedCoupon.minOrder;
  const isNegative = totals.total < 0;

  const logsHtml =
    logs.length === 0
      ? '<div class="empty-state">Chưa có thao tác nào. Nhật ký hành động sẽ hiển thị tại đây.</div>'
      : `
        <ul class="log-list">
          ${logs
            .map(
              (entry) => `
                <li class="log-item">
                  <span class="log-time">${entry.time}</span>
                  <span class="log-action">${entry.action}</span>
                  <span>${escapeHtml(entry.detail)}</span>
                </li>
              `,
            )
            .join('')}
        </ul>
      `;

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Debug Inspector (Trạng thái trực tiếp)</h2>
          <p class="card-subtitle">Theo dõi dữ liệu state và lịch sử action để khoanh vùng nơi lỗi phát sinh</p>
        </div>
        ${
          isInvalidCoupon || isNegative
            ? '<span class="badge badge-danger">Phát hiện trạng thái lỗi</span>'
            : '<span class="badge badge-success">State hợp lệ</span>'
        }
      </div>

      <div class="snapshot-grid">
        <div class="metric-box">
          <div class="metric-label">totals.subtotal</div>
          <div class="metric-value">${formatVND(totals.subtotal)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">appliedCoupon</div>
          <div class="metric-value ${isInvalidCoupon ? 'anomaly' : ''}">
            ${appliedCoupon ? `${appliedCoupon.code} (min ${formatVND(appliedCoupon.minOrder)})` : 'null'}
          </div>
        </div>
        <div class="metric-box">
          <div class="metric-label">totals.discount</div>
          <div class="metric-value ${isInvalidCoupon ? 'anomaly' : ''}">${formatVND(totals.discount)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">totals.total</div>
          <div class="metric-value ${isNegative ? 'anomaly' : ''}">${formatVND(totals.total)}</div>
        </div>
      </div>

      <h3 class="sub-heading">Lịch sử thao tác gần nhất</h3>
      ${logsHtml}
    </section>
  `;
}
