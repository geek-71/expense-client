const styles = {
  credit: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  debit: 'bg-red-50 text-red-700 border border-red-200',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
  captain: 'bg-violet-50 text-violet-700 border border-violet-200',
}

export default function Badge({ type, children }) {
  return (
    <span className={`inline-block text-xs px-2 py-0.5 rounded-md font-medium ${styles[type] || ''}`}>
      {children}
    </span>
  )
}
