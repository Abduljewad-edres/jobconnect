// Format salary range
export function formatSalary(min, max, currency = 'ETB', period = 'month') {
  const fmt = n => n.toLocaleString();
  if (!min && !max) return 'Negotiable';
  if (!max) return `${currency} ${fmt(min)}/${period}`;
  return `${currency} ${fmt(min)}–${fmt(max)}/${period}`;
}

// Relative time
export function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  const days = Math.floor(diff / 86400);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

// Format date
export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-ET', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Application status color
export function statusColor(status) {
  const map = {
    Applied: 'badge-info',
    'Under Review': 'badge-warning',
    Shortlisted: 'badge-primary',
    Interview: 'badge-secondary',
    Selected: 'badge-success',
    Rejected: 'badge-danger',
    Scheduled: 'badge-primary',
    Completed: 'badge-success',
    Cancelled: 'badge-danger',
  };
  return map[status] || 'badge-secondary';
}

// Validate email
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Validate phone
export function isValidPhone(phone) {
  return /^(\+251|0)[0-9]{9}$/.test(phone.replace(/\s/g, ''));
}

// Truncate text
export function truncate(str, n = 120) {
  return str?.length > n ? str.slice(0, n) + '...' : str;
}

// Generate stars array
export function getStars(rating) {
  return Array.from({ length: 5 }, (_, i) => i < Math.round(rating));
}
