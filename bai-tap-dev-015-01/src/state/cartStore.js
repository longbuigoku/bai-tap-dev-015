import { PRODUCTS, COUPONS } from '../data/products.js';
import { calculateSubtotal, calculateCartTotals } from '../utils/pricing.js';

function createLogEntry(action, detail) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    time: new Date().toLocaleTimeString('vi-VN', { hour12: false }),
    action,
    detail,
  };
}

export function createCartStore() {
  const state = {
    items: [],
    appliedCoupon: null,
    couponMessage: null,
    logs: [],
  };

  const listeners = new Set();

  function notify() {
    const snapshot = getState();
    listeners.forEach((listener) => listener(snapshot));
  }

  function record(action, detail) {
    state.logs = [createLogEntry(action, detail), ...state.logs].slice(0, 15);
  }

  function getState() {
    const totals = calculateCartTotals(state.items, state.appliedCoupon);
    return {
      items: state.items.map((item) => ({ ...item })),
      appliedCoupon: state.appliedCoupon ? { ...state.appliedCoupon } : null,
      couponMessage: state.couponMessage ? { ...state.couponMessage } : null,
      logs: state.logs.map((entry) => ({ ...entry })),
      totals,
    };
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function addItem(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const existing = state.items.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      state.items.push({ ...product, quantity: 1 });
    }

    record('ADD_ITEM', `Thêm "${product.name}" (x1)`);
    notify();
  }

  function applyCoupon(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      state.couponMessage = {
        type: 'error',
        text: 'Vui lòng nhập mã giảm giá.',
      };
      notify();
      return false;
    }

    const coupon = COUPONS[code];
    if (!coupon) {
      state.couponMessage = {
        type: 'error',
        text: `Mã "${code}" không tồn tại.`,
      };
      record('APPLY_COUPON', `Thất bại: mã "${code}" không hợp lệ`);
      notify();
      return false;
    }

    const subtotal = calculateSubtotal(state.items);
    if (subtotal < coupon.minOrder) {
      state.couponMessage = {
        type: 'error',
        text: `Mã ${coupon.code} chỉ áp dụng cho đơn từ ${coupon.minOrder.toLocaleString('vi-VN')}đ.`,
      };
      record(
        'APPLY_COUPON',
        `Từ chối ${coupon.code}: tạm tính ${subtotal.toLocaleString('vi-VN')}đ < ${coupon.minOrder.toLocaleString('vi-VN')}đ`,
      );
      notify();
      return false;
    }

    state.appliedCoupon = coupon;
    state.couponMessage = {
      type: 'success',
      text: `Đã áp dụng mã ${coupon.code}: ${coupon.label}.`,
    };
    record(
      'APPLY_COUPON',
      `Áp dụng ${coupon.code} (tạm tính ${subtotal.toLocaleString('vi-VN')}đ)`,
    );
    notify();
    return true;
  }

  function updateQuantity(productId, delta) {
    const target = state.items.find((item) => item.id === productId);
    if (!target) return;

    const nextQuantity = target.quantity + delta;
    if (nextQuantity <= 0) {
      state.items = state.items.filter((item) => item.id !== productId);
      record('UPDATE_QTY', `Giảm "${target.name}" về 0 và xóa khỏi giỏ`);
    } else {
      target.quantity = nextQuantity;
      record('UPDATE_QTY', `Cập nhật "${target.name}" -> SL ${nextQuantity}`);
    }

    // Nghi vấn lỗi: sau khi thay đổi số lượng, không kiểm tra lại state.appliedCoupon
    notify();
  }

  function removeItem(productId) {
    const target = state.items.find((item) => item.id === productId);
    if (!target) return;

    state.items = state.items.filter((item) => item.id !== productId);
    record('REMOVE_ITEM', `Xóa "${target.name}" khỏi giỏ hàng`);

    // Nghi vấn lỗi: sau khi xóa sản phẩm, không kiểm tra lại state.appliedCoupon
    notify();
  }

  function clearCoupon() {
    if (!state.appliedCoupon) return;
    const prevCode = state.appliedCoupon.code;
    state.appliedCoupon = null;
    state.couponMessage = {
      type: 'info',
      text: `Đã gỡ mã giảm giá ${prevCode}.`,
    };
    record('CLEAR_COUPON', `Gỡ mã ${prevCode}`);
    notify();
  }

  function resetCart() {
    state.items = [];
    state.appliedCoupon = null;
    state.couponMessage = null;
    state.logs = [];
    notify();
  }

  return {
    getState,
    subscribe,
    addItem,
    applyCoupon,
    updateQuantity,
    removeItem,
    clearCoupon,
    resetCart,
  };
}

export const cartStore = createCartStore();
