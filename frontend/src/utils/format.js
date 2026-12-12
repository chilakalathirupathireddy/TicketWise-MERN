export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '-');
export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('');
export const CATEGORIES = ['Technical', 'Billing', 'Account', 'Delivery'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const SENTIMENTS = ['Positive', 'Neutral', 'Negative'];
export const STATUSES = ['Open', 'In Progress', 'Waiting for Customer', 'Resolved', 'Closed'];
