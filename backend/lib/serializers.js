"use strict";

// قالب خروجی دقیقاً همان ساختاری است که فرانت‌اند قبلاً در localStorage نگه می‌داشت.
const productOut = (row) => {
  const out = {
    id: row.id,
    name: row.name,
    price: row.price,
    category: row.category_id,
    stock: row.stock,
    description: row.description,
    active: !!row.active,
    discount: row.discount,
    popular: !!row.popular,
    featured: !!row.featured,
    isNew: !!row.is_new,
    visualIndex: row.visual_index,
  };
  if (row.image) out.image = row.image;
  return out;
};

const categoryOut = (row) => {
  const out = { id: row.id, name: row.name, description: row.description, art: row.art, accent: row.accent };
  if (row.image) out.image = row.image;
  return out;
};

const userOut = (row) => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email,
  createdAt: row.created_at,
});

function ordersOut(db, rows) {
  if (!rows.length) return [];
  const itemsByOrder = new Map();
  // اقلام سفارش‌ها دسته‌ای خوانده می‌شوند تا از محدودیت تعداد پارامتر SQLite عبور نکنیم.
  for (let start = 0; start < rows.length; start += 400) {
    const ids = rows.slice(start, start + 400).map((row) => row.id);
    const marks = ids.map(() => "?").join(",");
    const items = db.all(
      `SELECT order_id, product_id, name, price, qty FROM order_items WHERE order_id IN (${marks}) ORDER BY id`,
      ...ids
    );
    for (const item of items) {
      if (!itemsByOrder.has(item.order_id)) itemsByOrder.set(item.order_id, []);
      itemsByOrder.get(item.order_id).push({
        productId: item.product_id,
        name: item.name,
        price: item.price,
        qty: item.qty,
      });
    }
  }
  return rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    customer: { name: row.customer_name, phone: row.customer_phone, email: row.customer_email },
    items: itemsByOrder.get(row.id) || [],
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
  }));
}

module.exports = { productOut, categoryOut, userOut, ordersOut };
