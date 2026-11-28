import { resetProductsToDemo } from './productService';
import { resetOrdersToDemo } from './orderService';
import { resetSellerProfileToDemo } from './sellerService';
import { STORAGE_KEYS, readStorage, writeStorage } from './storageKeys';

const DEFAULT_SETTINGS = {
  lowStockDefaultThreshold: 4,
  defaultCommissionRate: 10,
  currencyDisplay: 'INR',
  notifyLowStock: true,
  notifyNewOrders: true,
  compactTables: false,
};

export function getDashboardSettings() {
  const saved = readStorage(STORAGE_KEYS.SETTINGS);
  if (saved && typeof saved === 'object') {
    return { ...DEFAULT_SETTINGS, ...saved };
  }
  writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS };
}

export function updateDashboardSettings(updates) {
  const current = getDashboardSettings();
  const next = { ...current, ...updates };
  writeStorage(STORAGE_KEYS.SETTINGS, next);
  return next;
}

export function resetAllDemoData() {
  resetProductsToDemo();
  resetOrdersToDemo();
  resetSellerProfileToDemo();
  writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
}
