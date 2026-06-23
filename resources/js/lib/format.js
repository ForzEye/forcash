export function formatCurrency(amount) {
  if (amount == null) return 'Rp 0';
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
}

export function formatDate(date) {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

// Helper to fetch JSON with CSRF (for POST/PUT/DELETE)
export async function apiFetch(url, options = {}) {
  const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  const headers = {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { 'X-CSRF-TOKEN': token } : {}),
    ...(options.headers || {}),
  };
  return fetch(url, { credentials: 'same-origin', ...options, headers });
}
