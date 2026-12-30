import './style.css';
import { cartStore } from './state/cartStore.js';
import { renderProductList } from './components/ProductList.js';
import { renderCartPanel } from './components/CartPanel.js';
import { renderDebugInspector } from './components/DebugInspector.js';
import { renderBugReportPanel } from './components/BugReportPanel.js';

const app = document.querySelector('#app');

let activeTab = 'steps';
let couponDraft = '';

function render(state) {
  const isInvalidCoupon =
    Boolean(state.appliedCoupon) &&
    state.totals.subtotal < state.appliedCoupon.minOrder;
  const isNegativeTotal = state.totals.total < 0;

  app.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <div>
          <div class="badge-row">
            <span class="badge badge-info">bai-tap-dev-015-01</span>
            <span class="badge badge-warning">BUG-015-01 (giữ nguyên để tái hiện)</span>
            ${
              isInvalidCoupon || isNegativeTotal
                ? '<span class="badge badge-danger">Đang ở trạng thái lỗi</span>'
                : ''
            }
          </div>
          <h1>Mini Shop — Tái hiện &amp; Khoanh vùng Bug</h1>
          <p>Mô phỏng lỗi mất hiệu lực kiểm tra điều kiện mã giảm giá khi cập nhật giỏ hàng.</p>
        </div>
      </header>

      <main class="main-grid">
        <div class="stack">
          ${renderProductList()}
          ${renderCartPanel(state, couponDraft)}
          ${renderDebugInspector(state)}
        </div>
        <aside class="stack">
          ${renderBugReportPanel(activeTab)}
        </aside>
      </main>
    </div>
  `;
}

app.addEventListener('input', (event) => {
  const input = event.target.closest('input[name="couponCode"]');
  if (input) {
    couponDraft = input.value;
  }
});

app.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-role="coupon-form"]');
  if (!form) return;
  event.preventDefault();

  const input = form.querySelector('input[name="couponCode"]');
  const code = input ? input.value : couponDraft;
  const applied = cartStore.applyCoupon(code);
  if (applied) {
    couponDraft = '';
  }
});

app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;

  const { action, productId, code, tab } = target.dataset;

  switch (action) {
    case 'add-item':
      cartStore.addItem(productId);
      break;
    case 'inc-qty':
      cartStore.updateQuantity(productId, 1);
      break;
    case 'dec-qty':
      cartStore.updateQuantity(productId, -1);
      break;
    case 'remove-item':
      cartStore.removeItem(productId);
      break;
    case 'fill-coupon':
      couponDraft = code || '';
      render(cartStore.getState());
      break;
    case 'clear-coupon':
      cartStore.clearCoupon();
      break;
    case 'reset-cart':
      couponDraft = '';
      cartStore.resetCart();
      break;
    case 'switch-tab':
      activeTab = tab === 'isolation' ? 'isolation' : 'steps';
      render(cartStore.getState());
      break;
    default:
      break;
  }
});

cartStore.subscribe(render);
render(cartStore.getState());
