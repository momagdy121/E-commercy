/**
 * HTTP client for the API. Exposes get/post; uses API_BASE_URL from config.js.
 */
const api = {
  /** GET request; returns { data, status }; throws on !res.ok */
  async get(path, options = {}) {
    const res = await fetch(API_BASE_URL + path, {
      ...options,
      headers: { ...options.headers },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw { status: res.status, data };
    return { data, status: res.status };
  },

  /** POST request with JSON body; returns { data, status }; throws on !res.ok */
  async post(path, body, options = {}) {
    const res = await fetch(API_BASE_URL + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: JSON.stringify(body),
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw { status: res.status, data };
    return { data, status: res.status };
  },
};
