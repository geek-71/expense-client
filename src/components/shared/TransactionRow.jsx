import Badge from './Badge'
import Avatar from './Avatar'
import { fmt, formatDate } from '../../utils'

export default function TransactionRow({ tx, member, showMember = false }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
      {showMember && member && (
        <Avatar name={member.name} color={member.color} bg={member.bg} size="sm" />
      )}
      <div className="flex-1 min-w-0">
        {showMember && member && (
          <div className="text-xs font-medium text-gray-700">{member.name}</div>
        )}
        <div className="text-sm font-medium text-gray-800 truncate">{tx.note || '—'}</div>
        <div className="text-xs text-gray-400 mt-0.5">
          {formatDate(tx.date)}
          {tx.initiatedBy === 'captain' && (
            <span className="ml-1.5 text-violet-500">· by Captain</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Badge type={tx.type}>
          {tx.type === 'credit' ? '+' : '-'}{fmt(tx.amount)}
        </Badge>
        <Badge type={tx.status}>{tx.status}</Badge>
      </div>
    </div>
  )
}
