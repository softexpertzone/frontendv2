/**
 * API Fetcher Utility
 * Standardizes API communication and prevents path duplication.
 */
/**
 * API Fetcher Utility
 * Standardizes API communication and prevents path duplication.
 */
export async function apiFetch(url, options = {}) {
  // 1. Define the base host only (do not include /api here)
  const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000';

  // 2. Normalization logic:
  // - If the incoming url starts with '/api', keep it as is.
  // - If it doesn't, prepend '/api' to ensure consistency.
  const path = url.startsWith('/api') ? url : `/api${url.startsWith('/') ? url : `/${url}`}`;

  // 3. Construct the full URL
  const fullUrl = `${BASE_URL}${path}`;

  const config = {
    ...options,
    cache: 'no-store', // ✅ FIX: Force Next.js to always fetch fresh data
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate', // ✅ FIX: Stop browser from caching
      // Attach JWT token if available
      ...((typeof window !== 'undefined' && localStorage.getItem('token'))
          ? { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
          : {}),
      ...options.headers
    }
  };

  try {
    const response = await fetch(fullUrl, config);

    // 1. Handle Unauthorized (401)
    if (response.status === 401) {
      if (typeof window !== 'undefined') localStorage.removeItem('token');
      return { data: null, error: 'Unauthorized', status: 401 };
    }

    // 2. Safe JSON parsing
    const text = await response.text();
    let data = {};

    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      console.error(`[Format Error] ${fullUrl} returned non-JSON.`);
      return { data: null, error: 'Server returned invalid data format', status: 500 };
    }

    // 3. Handle non-2xx statuses (Errors)
    if (!response.ok) {
      const errorMessage = data.message || data.error || `Status ${response.status}`;
      console.error(`[API Error] ${fullUrl}:`, { status: response.status, message: errorMessage });
      return { data: null, error: errorMessage, status: response.status };
    }

    // 4. Return successful response
    return { data, error: null, status: response.status };
  } catch (error) {
    console.error(`[Network Error] ${fullUrl}:`, error.message);
    return { data: null, error: error.message, status: 0 };
  }
}