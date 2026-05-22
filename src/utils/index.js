export function fmt(n) {
  return '₹' + Number(n).toLocaleString('en-IN')
}

export function initials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

export function nowDate() {
  return new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function generateId() {
  return crypto.randomUUID()
}

export const MEMBER_COLORS = [
  { color: '#3B82F6', bg: '#1e3a5f' },
  { color: '#10B981', bg: '#052e1e' },
  { color: '#F97316', bg: '#3b1805' },
  { color: '#EC4899', bg: '#3a0d1e' },
  { color: '#8B5CF6', bg: '#2e1065' },
  { color: '#06B6D4', bg: '#082f49' },
]
