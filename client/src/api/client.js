const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');

async function parseResponse(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('The server returned an invalid response.');
  }
}

export async function apiRequest(path, options = {}) {
  if (!API_URL) {
    throw new Error('VITE_API_URL is not configured.');
  }
  const { query, ...requestOptions } = options;
  const url = new URL(`${API_URL}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  }

  try {
    const response = await fetch(url, {
      ...requestOptions,
      headers: {
        ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
        ...requestOptions.headers
      }
    });
    const data = await parseResponse(response);
    if (!response.ok) {
      const message = data?.error || `Request failed (${response.status})`;
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Could not connect to the server. Check the API address and network.');
    }
    throw error;
  }
}
