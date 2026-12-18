import { API_BASE, API_CONFIG_ERROR } from './apiConfig';

async function fetchJson(endpoint) {
  if (!API_BASE) {
    console.error(`[publicApi] ${API_CONFIG_ERROR}`);
    return null;
  }
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (err) {
    console.warn(`[publicApi] Failed to fetch ${endpoint}:`, err.message);
    return null;
  }
}

export const publicApi = {
  getWebsiteContent: async () => {
    if (!API_BASE) {
      console.error(`[publicApi] ${API_CONFIG_ERROR}`);
      return {};
    }
    try {
      const res = await fetch(`${API_BASE}/public/website-content`, { headers: { Accept: 'application/json' } });
      if (!res.ok) return {};
      const json = await res.json();
      return json.success && json.content ? json.content : {};
    } catch (err) {
      console.warn('[publicApi] Failed to fetch website content:', err.message);
      return {};
    }
  },
  getStaff: () => fetchJson('/public/staff'),
  getAchievements: () => fetchJson('/public/achievements?limit=100'),
  getResults: () => fetchJson('/public/results?limit=100'),
  getCampusStories: () => fetchJson('/public/campus-stories?limit=100'),
  getEvents: () => fetchJson('/public/events?limit=100'),
};
