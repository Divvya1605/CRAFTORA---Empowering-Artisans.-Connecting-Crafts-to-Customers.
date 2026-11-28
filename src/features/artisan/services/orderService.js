import { INITIAL_MOCK_ORDERS } from '../data/mockOrders';
import { getProducts } from './productService';
import { STORAGE_KEYS, readStorage, writeStorage } from './storageKeys';
import { isSupabaseConfigured, supabase } from '../../../lib/supabase.js';
import { getSellerProfile } from './sellerService';

/**
 * Order & Revenue analytics service backed by localStorage.
 * Every KPI, chart series, and best-seller rank is computed directly from
 * persisted `orders` and `products` records (zero fabricated/AI metrics).
 * Shared checkout orders load from Supabase when configured, with local demo fallback.
 */

const PENDING_STATUSES = new Set(['New', 'Confirmed', 'Processing']);
const COMPLETED_STATUSES = new Set(['Delivered', 'Completed']);
const ORDERS_SEED_VERSION_KEY = 'craftora_orders_seed_version';
const CURRENT_ORDERS_SEED_VERSION = 'v2-all-categories';

const STATUS_TO_DB = { New: 'pending', Confirmed: 'confirmed', Processing: 'processing', Shipped: 'shipped', Delivered: 'delivered', Completed: 'delivered', Cancelled: 'cancelled' };
const DB_TO_STATUS = { pending: 'New', new: 'New', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', completed: 'Delivered', cancelled: 'Cancelled' };

/** Load this seller's shared checkout orders; local demo orders remain the offline fallback. */
export async function loadOrders() {
  if (!isSupabaseConfigured()) return getOrders();
  try {
    const seller = getSellerProfile();
    const { data: artisan, error: artisanError } = await supabase.from('artisans').select('artisan_id').eq('email', seller.email).maybeSingle();
    if (artisanError) throw artisanError;
    if (!artisan) return getOrders();
    const { data, error } = await supabase.from('orders').select(`order_id, customer_name, total_amount, status, created_at, order_items!inner(quantity, unit_price, products!inner(product_id, name, artisan_id))`).eq('order_items.products.artisan_id', artisan.artisan_id).order('created_at', { ascending: false });
    if (error) throw error;
    const orders = (data || []).map((row) => {
      const items = row.order_items || [];
      const total = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_price || 0), 0);
      return {
        id: row.order_id,
        customerName: row.customer_name || 'Customer',
        customerCity: '',
        productId: items.map((item) => item.products?.product_id).filter(Boolean).join(','),
        productName: items.map((item) => item.products?.name).filter(Boolean).join(', '),
        quantity: items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        totalAmount: Math.round((total + Number.EPSILON) * 100) / 100,
        orderDate: row.created_at,
        status: DB_TO_STATUS[String(row.status || '').toLowerCase()] || 'New',
        paymentStatus: 'Pending Settlement',
        isDemo: false,
        items: items.map((item) => ({
          productId: item.products?.product_id,
          productName: item.products?.name || 'Handcrafted item',
          quantity: Number(item.quantity || 0),
          totalAmount: Math.round((Number(item.quantity || 0) * Number(item.unit_price || 0) + Number.EPSILON) * 100) / 100,
        })),
      };
    });
    writeStorage(STORAGE_KEYS.ORDERS, orders);
    return orders;
  } catch (error) {
    console.warn('Could not load shared Supabase orders; showing saved local orders.', error);
    return getOrders();
  }
}

/** Persist status changes to the shared checkout order when the order is a database row. */
export async function persistOrderStatus(orderId, nextStatus) {
  const current = getOrders().find((order) => order.id === orderId);
  if (isSupabaseConfigured() && current && !String(orderId).startsWith('ORD-') && !String(orderId).startsWith('DEMO-')) {
    const { data, error } = await supabase.from('orders').update({ status: STATUS_TO_DB[nextStatus] }).eq('order_id', orderId).select('order_id').maybeSingle();
    if (error) throw error;
    if (!data) throw new Error(`Order ${orderId} was not updated in Supabase.`);
  }
  return updateOrderStatus(orderId, nextStatus);
}

function deduplicateOrdersById(orders) {
  const seen = new Set();
  const result = [];
  for (const order of orders) {
    if (!order || !order.id || seen.has(order.id)) continue;
    seen.add(order.id);
    result.push(order);
  }
  return result;
}

function seedOrdersIfMissing() {
  const raw = window.localStorage.getItem(STORAGE_KEYS.ORDERS);
  const seedVersion = window.localStorage.getItem(ORDERS_SEED_VERSION_KEY);

  if (raw === null) {
    writeStorage(STORAGE_KEYS.ORDERS, INITIAL_MOCK_ORDERS);
    window.localStorage.setItem(ORDERS_SEED_VERSION_KEY, CURRENT_ORDERS_SEED_VERSION);
    return [...INITIAL_MOCK_ORDERS];
  }

  const existing = readStorage(STORAGE_KEYS.ORDERS, []);
  const safeExisting = Array.isArray(existing) ? deduplicateOrdersById(existing) : [];

  if (seedVersion !== CURRENT_ORDERS_SEED_VERSION) {
    const existingIds = new Set(safeExisting.map((o) => o.id));
    const missingOrders = INITIAL_MOCK_ORDERS.filter((o) => !existingIds.has(o.id));
    const merged = [...missingOrders, ...safeExisting];
    writeStorage(STORAGE_KEYS.ORDERS, merged);
    window.localStorage.setItem(ORDERS_SEED_VERSION_KEY, CURRENT_ORDERS_SEED_VERSION);
    return merged;
  }

  return safeExisting;
}

export function getOrders() {
  const orders = seedOrdersIfMissing();
  return [...orders].sort(
    (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
  );
}

export function updateOrderStatus(orderId, nextStatus) {
  const orders = seedOrdersIfMissing();
  let updatedOrder = null;
  const next = orders.map((order) => {
    if (order.id !== orderId) return order;
    const paymentStatus = COMPLETED_STATUSES.has(nextStatus)
      ? 'Settled'
      : nextStatus === 'Cancelled'
        ? 'Refunded'
        : 'Pending Settlement';
    updatedOrder = {
      ...order,
      status: nextStatus,
      paymentStatus,
    };
    return updatedOrder;
  });
  writeStorage(STORAGE_KEYS.ORDERS, next);
  return updatedOrder;
}

export function resetOrdersToDemo() {
  writeStorage(STORAGE_KEYS.ORDERS, INITIAL_MOCK_ORDERS);
  window.localStorage.setItem(ORDERS_SEED_VERSION_KEY, CURRENT_ORDERS_SEED_VERSION);
  return getOrders();
}

export function getOrderAndRevenueMetrics(range = 'all', overrides = {}) {
  const allOrders = Array.isArray(overrides.orders) ? overrides.orders : getOrders();
  const products = Array.isArray(overrides.products) ? overrides.products : getProducts();
  const productMap = new Map(products.map((p) => [p.id, p]));

  // Anchor to the latest order date or current reference date (2026-11-27)
  const referenceDate = new Date();

  const rangeDaysMap = {
    '7d': 7,
    '30d': 30,
    '90d': 90,
    '180d': 180,
    all: null,
  };
  const maxDays = rangeDaysMap[range] ?? null;

  const filteredOrders = maxDays
    ? allOrders.filter((order) => {
        const diffDays =
          (referenceDate.getTime() - new Date(order.orderDate).getTime()) /
          (1000 * 60 * 60 * 24);
        return diffDays >= 0 && diffDays <= maxDays;
      })
    : allOrders;

  const nonCancelledOrders = filteredOrders.filter((o) => o.status !== 'Cancelled');
  const completedOrders = filteredOrders.filter((o) =>
    COMPLETED_STATUSES.has(o.status)
  );
  const pendingOrders = filteredOrders.filter((o) => PENDING_STATUSES.has(o.status));
  const unsettledOrders = filteredOrders.filter(
    (o) => !COMPLETED_STATUSES.has(o.status) && o.status !== 'Cancelled'
  );

  // Consistent revenue definition: sum of totalAmount from Delivered / Completed orders
  const totalRevenue = completedOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );
  const pendingPayments = unsettledOrders.reduce(
    (sum, o) => sum + (Number(o.totalAmount) || 0),
    0
  );

  // Current month (Nov 2026) delivered revenue
  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();
  const currentMonthRevenue = allOrders
    .filter((o) => {
      if (!COMPLETED_STATUSES.has(o.status)) return false;
      const d = new Date(o.orderDate);
      return d.getUTCFullYear() === refYear && d.getUTCMonth() === refMonth;
    })
    .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  const averageOrderValue =
    completedOrders.length > 0
      ? Math.round(totalRevenue / completedOrders.length)
      : 0;

  // Rolling six-month series from the current month, derived from stored orders.
  const monthBuckets = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth() - 5 + index, 1));
    return { key: date.toISOString().slice(0, 7), value: { month: date.toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' }), revenue: 0, orders: 0, units: 0 } };
  });
  const monthlyMap = new Map(monthBuckets.map(({ key, value }) => [key, value]));

  filteredOrders.forEach((order) => {
    if (order.status === 'Cancelled') return;
    const d = new Date(order.orderDate);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    if (monthlyMap.has(key)) {
      const bucket = monthlyMap.get(key);
      bucket.orders += 1;
      bucket.units += Number(order.quantity) || 1;
      if (COMPLETED_STATUSES.has(order.status)) {
        bucket.revenue += Number(order.totalAmount) || 0;
      }
    }
  });
  const monthlySeries = Array.from(monthlyMap.values());

  // Weekly sales series (last 7 days from referenceDate, delivered revenue)
  const weeklySeries = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = new Date(referenceDate);
    day.setUTCDate(referenceDate.getUTCDate() - i);
    const isoDay = day.toISOString().slice(0, 10);
    const label = day.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const dayDelivered = filteredOrders.filter(
      (o) =>
        COMPLETED_STATUSES.has(o.status) &&
        String(o.orderDate || '').slice(0, 10) === isoDay
    );
    weeklySeries.push({
      day: label,
      revenue: dayDelivered.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0),
      orders: dayDelivered.length,
    });
  }

  // Best-selling products calculated from actual order item quantities (ranked by unitsSold)
  const productPerfMap = new Map();
  nonCancelledOrders.forEach((order) => {
    const lines = Array.isArray(order.items) && order.items.length ? order.items : [order];
    lines.forEach((line) => {
      const productId = line.productId || order.productId;
      const prod = productMap.get(productId);
      const fallbackImage = '/images/madhubani-silk-saree.jpg';
      const current = productPerfMap.get(productId) || {
        productId,
        productName: prod?.name || line.productName || order.productName,
        category: prod?.category || 'Handicrafts',
        image: prod?.images?.[prod?.primaryImageIndex || 0] || fallbackImage,
        unitsSold: 0,
        revenue: 0,
        deliveredRevenue: 0,
        orderCount: 0,
      };
      const qty = Number(line.quantity ?? order.quantity) || 1;
      const amt = Number(line.totalAmount ?? order.totalAmount) || 0;
      current.unitsSold += qty;
      current.orderCount += 1;
      if (COMPLETED_STATUSES.has(order.status)) {
        current.deliveredRevenue += amt;
        current.revenue += amt;
      }
      productPerfMap.set(productId, current);
    });
  });

  const topProducts = Array.from(productPerfMap.values()).sort((a, b) => {
    if (b.unitsSold !== a.unitsSold) return b.unitsSold - a.unitsSold;
    return b.revenue - a.revenue;
  });

  return {
    isDemoData: allOrders.every((order) => order.isDemo !== false),
    dataBasis: {
      source: allOrders.some((order) => order.isDemo === false) ? 'Supabase orders' : 'local demo orders',
      revenueRule: 'Sum of totalAmount for orders with status "Delivered" or "Completed"',
      bestSellerRule: 'Ranked by total ordered item quantity (excluding Cancelled orders)',
      lowStockRule: 'Products where stock <= lowStockThreshold',
    },
    totalProducts: products.length,
    totalOrders: filteredOrders.length,
    activeOrderCount: nonCancelledOrders.length,
    completedOrderCount: completedOrders.length,
    pendingOrderCount: pendingOrders.length,
    totalRevenue,
    settledEarnings: totalRevenue,
    pendingPayments,
    currentMonthRevenue,
    averageOrderValue,
    recentOrders: filteredOrders.slice(0, 5),
    monthlySeries,
    weeklySeries,
    topProducts,
  };
}
