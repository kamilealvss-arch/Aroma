const TRACKED_ORDER_STORAGE_KEY = 'aroma_tracked_order_id';

export function getStoredTrackedOrderId(): string | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const value = window.sessionStorage.getItem(TRACKED_ORDER_STORAGE_KEY);
    return value && value.trim().length > 0 ? value : null;
  } catch {
    return null;
  }
}

export function saveStoredTrackedOrderId(orderId: string | null): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (orderId && orderId.trim().length > 0) {
      window.sessionStorage.setItem(TRACKED_ORDER_STORAGE_KEY, orderId);
    } else {
      window.sessionStorage.removeItem(TRACKED_ORDER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in private browsing / restricted environments
  }
}
