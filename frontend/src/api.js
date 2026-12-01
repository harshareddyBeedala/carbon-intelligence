const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      detail = data.detail || detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return res;
}

export const api = {
  baseUrl: API_BASE,
  async health() {
    const res = await request('/api/health');
    return res.json();
  },
  async metadata() {
    const res = await request('/api/metadata');
    return res.json();
  },
  async calculate(payload) {
    const res = await request('/api/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  async simulate(payload) {
    const res = await request('/api/simulate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  async predict(payload) {
    const res = await request('/api/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  async combustionLab(payload) {
    const res = await request('/api/chemistry/combustion', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.json();
  },
  async listHistory() {
    const res = await request('/api/history');
    return res.json();
  },
  async saveHistory(label, calculationInput) {
    const res = await request('/api/history', {
      method: 'POST',
      body: JSON.stringify({ label, calculation_input: calculationInput }),
    });
    return res.json();
  },
  async deleteHistory(id) {
    const res = await request(`/api/history/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },
  async downloadPdf(payload) {
    const res = await request('/api/report/pdf', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.blob();
  },
};
