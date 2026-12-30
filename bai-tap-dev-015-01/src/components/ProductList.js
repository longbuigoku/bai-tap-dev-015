import { PRODUCTS } from '../data/products.js';
import { formatVND } from '../utils/formatCurrency.js';

export function renderProductList() {
  const cards = PRODUCTS.map(
    (product) => `
      <article class="product-item">
        <div>
          <div class="product-category">${product.category}</div>
          <h3 class="product-name">${product.name}</h3>
          <div class="product-price">${formatVND(product.price)}</div>
        </div>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          data-action="add-item"
          data-product-id="${product.id}"
        >
          + Thêm vào giỏ
        </button>
      </article>
    `,
  ).join('');

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Sản phẩm</h2>
          <p class="card-subtitle">Chọn sản phẩm để thêm vào giỏ hàng và tái hiện lỗi</p>
        </div>
      </div>
      <div class="product-grid">${cards}</div>
    </section>
  `;
}
