export function calculateSubtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function calculateCartTotals(items, appliedCoupon) {
  const subtotal = calculateSubtotal(items);
  // Nghi vấn lỗi: không kiểm tra lại subtotal >= appliedCoupon.minOrder
  const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  // Nghi vấn lỗi: không chặn giá trị âm (Math.max(0, ...))
  const total = subtotal - discount;

  return { subtotal, discount, total };
}
