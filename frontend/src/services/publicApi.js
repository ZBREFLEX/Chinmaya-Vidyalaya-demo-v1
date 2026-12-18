const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function fetchJson(endpoint) {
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
