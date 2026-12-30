import { COUPONS } from '../data/products.js';
import { formatVND } from '../utils/formatCurrency.js';

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderCartPanel(state, couponDraft) {
  const { items, appliedCoupon, couponMessage, totals } = state;
  const isInvalidCouponState =
    Boolean(appliedCoupon) && totals.subtotal < appliedCoupon.minOrder;
  const isNegativeTotal = totals.total < 0;
  const isBugActive = isInvalidCouponState || isNegativeTotal;

  const itemsHtml =
    items.length === 0
      ? '<div class="empty-state">Giỏ hàng đang trống. Hãy thêm sản phẩm từ danh sách bên trên.</div>'
      : `
        <div class="cart-list">
          ${items
            .map(
              (item) => `
                <div class="cart-item">
                  <div>
                    <div class="cart-item-name">${escapeHtml(item.name)}</div>
                    <div class="cart-item-meta">${formatVND(item.price)} / sp · Thành tiền: ${formatVND(item.price * item.quantity)}</div>
                  </div>
                  <div class="qty-controls">
                    <button
                      type="button"
                      class="btn btn-icon"
                      aria-label="Giảm số lượng ${escapeHtml(item.name)}"
                      data-action="dec-qty"
                      data-product-id="${item.id}"
                    >−</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button
                      type="button"
                      class="btn btn-icon"
                      aria-label="Tăng số lượng ${escapeHtml(item.name)}"
                      data-action="inc-qty"
                      data-product-id="${item.id}"
                    >+</button>
                  </div>
                  <button
                    type="button"
                    class="btn btn-danger-outline btn-sm"
                    data-action="remove-item"
                    data-product-id="${item.id}"
                  >Xóa</button>
                </div>
              `,
            )
            .join('')}
        </div>
      `;

  const hintButtons = Object.values(COUPONS)
    .map(
      (c) => `
        <button
          type="button"
          class="chip-btn"
          data-action="fill-coupon"
          data-code="${c.code}"
          title="${escapeHtml(c.label)}"
        >${c.code}</button>
      `,
    )
    .join('');

  const messageHtml = couponMessage
    ? `<div class="message-box message-${couponMessage.type}">${escapeHtml(couponMessage.text)}</div>`
    : '';

  const bugAlertHtml = isBugActive
    ? `
      <div class="bug-alert" role="alert">
        <strong>Đã tái hiện BUG-015-01!</strong>
        ${
          isNegativeTotal
            ? `Tổng thanh toán đang bị âm (${formatVND(totals.total)}) vì mã <code>${appliedCoupon.code}</code> vẫn trừ ${formatVND(totals.discount)} dù tạm tính chỉ còn ${formatVND(totals.subtotal)}.`
            : `Mã <code>${appliedCoupon.code}</code> yêu cầu đơn từ ${formatVND(appliedCoupon.minOrder)}, nhưng vẫn đang được áp dụng khi tạm tính chỉ còn ${formatVND(totals.subtotal)}.`
        }
      </div>
    `
    : '';

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Giỏ hàng &amp; Mã giảm giá</h2>
          <p class="card-subtitle">Thử áp dụng mã <code>GIAM50K</code> rồi giảm số lượng hoặc xóa sản phẩm</p>
        </div>
        <button type="button" class="btn btn-sm" data-action="reset-cart">
          Reset giỏ hàng
        </button>
      </div>

      ${itemsHtml}

      <div class="coupon-section">
        <form class="coupon-form" data-role="coupon-form">
          <input
            type="text"
            class="coupon-input"
            name="couponCode"
            placeholder="Nhập mã giảm giá (VD: GIAM50K)"
            value="${escapeHtml(couponDraft)}"
            autocomplete="off"
          />
          <button type="submit" class="btn btn-primary btn-sm">Áp dụng</button>
          ${
            appliedCoupon
              ? '<button type="button" class="btn btn-sm" data-action="clear-coupon">Gỡ mã</button>'
              : ''
          }
        </form>

        <div class="coupon-hints">
          <span>Điền nhanh:</span>
          ${hintButtons}
          <span>(GIAM50K: -50.000đ cho đơn ≥ 200.000đ)</span>
        </div>

        ${messageHtml}
      </div>

      <div class="totals-box">
        <div class="total-row">
          <span>Tạm tính</span>
          <span>${formatVND(totals.subtotal)}</span>
        </div>
        <div class="total-row">
          <span>Giảm giá ${appliedCoupon ? `(<code>${appliedCoupon.code}</code>)` : ''}</span>
          <span>−${formatVND(totals.discount)}</span>
        </div>
        <div class="total-row final">
          <span>Tổng thanh toán</span>
          <span class="${isNegativeTotal ? 'total-negative' : ''}">${formatVND(totals.total)}</span>
        </div>
      </div>

      ${bugAlertHtml}
    </section>
  `;
}
