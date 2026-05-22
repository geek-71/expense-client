export function TypeBadge({ type, amount }) {
  const sign = type === 'credit' ? '+' : '-'
  const cls = type === 'credit' ? 'badge-credit' : 'badge-debit'
  return <span className={cls}>{sign}₹{Number(amount).toLocaleString('en-IN')}</span>
}

export function StatusBadge({ status }) {
  const cls = { pending: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' }[status] || 'badge-pending'
  return <span className={cls}>{status}</span>
}
