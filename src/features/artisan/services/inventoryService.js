import { getProducts, updateProduct } from './productService';

/**
 * Inventory service built atop productService.
 * Ensures inventory counts stay synchronized across Dashboard, My Products, and Inventory pages.
 * Inventory counts are persisted through the shared product store.
 */

export function getStockStatus(stock, threshold = 4) {
  const qty = Number(stock) || 0;
  const limit = Number(threshold) || 0;
  if (qty <= 0) return 'Out of Stock';
  if (qty <= limit) return 'Low Stock';
  return 'In Stock';
}

export function getInventoryItems(productsList = null) {
  const source = Array.isArray(productsList) ? productsList : getProducts();
  return source.map((product) => ({
    ...product,
    stockStatus: getStockStatus(product.stock, product.lowStockThreshold),
  }));
}

export function getInventorySummary(productsList = null) {
  const items = getInventoryItems(productsList);
  const totalItems = items.length;
  const totalUnits = items.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const inStockCount = items.filter((p) => p.stockStatus === 'In Stock').length;
  const lowStockCount = items.filter((p) => p.stockStatus === 'Low Stock').length;
  const outOfStockCount = items.filter((p) => p.stockStatus === 'Out of Stock').length;

  return {
    totalItems,
    totalUnits,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    alerts: items.filter((p) => p.stockStatus !== 'In Stock'),
  };
}

export function setProductStock(productId, newQuantity) {
  const parsed = Math.floor(Number(newQuantity));
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { error: 'Stock quantity cannot be negative.', product: null };
  }
  const updated = updateProduct(productId, { stock: parsed });
  return { error: '', product: updated };
}

export function adjustProductStock(productId, delta) {
  const items = getProducts();
  const target = items.find((p) => p.id === productId);
  if (!target) {
    return { error: 'Product not found.', product: null };
  }
  const nextQty = Math.max(0, (Number(target.stock) || 0) + Number(delta));
  const updated = updateProduct(productId, { stock: nextQty });
  return { error: '', product: updated };
}
