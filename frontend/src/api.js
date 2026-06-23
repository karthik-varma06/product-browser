const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path) {
  const response = await fetch(`${API_URL}${path}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

export function getCategories() {
  return request('/categories');
}

export function getProducts({ category, cursor, limit = 20 } = {}) {
  const params = new URLSearchParams();
  params.set('limit', String(limit));

  if (category && category !== 'All') {
    params.set('category', category);
  }

  if (cursor) {
    params.set('cursor', cursor);
  }

  return request(`/products?${params.toString()}`);
}
