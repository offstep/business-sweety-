import { sb } from './supabase.js';

const SESSION_KEY = 'sw_analytics_session';
const VISIT_KEY = 'sw_analytics_visit';

export function analyticsSessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = globalThis.crypto?.randomUUID?.() || `sw-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return `sw-${Date.now()}`;
  }
}

export function trackStoreEvent(eventType, page, cartItems = 0, durationSeconds = 0) {
  const payload = {
    session_id: analyticsSessionId(),
    event_type: eventType,
    page: String(page || '/').slice(0, 180),
    cart_items: Math.max(0, Number(cartItems) || 0),
    duration_seconds: Math.max(0, Number(durationSeconds) || 0),
  };
  return sb.from('store_analytics_events').insert(payload).then(({ error }) => {
    if (error && import.meta.env.DEV) console.warn('Analytics event not saved:', error.message);
  }).catch(() => {});
}

export function trackPageView(path) {
  try {
    if (!sessionStorage.getItem(VISIT_KEY)) {
      sessionStorage.setItem(VISIT_KEY, '1');
      trackStoreEvent('visit', path);
    }
    const now = Date.now();
    const last = sessionStorage.getItem('sw_analytics_last_page');
    const [lastPath, lastTime] = last ? last.split('|') : [];
    if (lastPath === path && now - Number(lastTime || 0) < 1500) return;
    sessionStorage.setItem('sw_analytics_last_page', `${path}|${now}`);
    trackStoreEvent('page_view', path);
  } catch {
    trackStoreEvent('page_view', path);
  }
}
