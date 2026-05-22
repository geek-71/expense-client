import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import TransactionRow from '../shared/TransactionRow'
import SearchBar from '../shared/SearchBar'

export default function MemberHistory({ memberId }) {
  const { state } = useApp()
  const [search, setSearch] = useState('')

  const txs = state.transactions
    .filter(t => t.memberId === memberId)
    .slice()
    .reverse()

  const filtered = search.trim()
    ? txs.filter(t => {
        const q = search.toLowerCase()
        return (
          t.note?.toLowerCase().includes(q) ||
          String(t.amount).includes(q)
        )
      })
    : txs

  if (!txs.length) {
    return <div className="text-center text-sm text-gray-400 py-12">No transactions yet</div>
  }

  return (
    <div>
      <SearchBar value={search} onChange={setSearch} placeholder="Search note or amount…" />
      {filtered.length === 0 ? (
        <div className="text-center text-sm text-gray-400 py-8">No results for "{search}"</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl px-4">
          {filtered.map(tx => (
            <TransactionRow key={tx.id} tx={tx} />
          ))}
        </div>
      )}
    </div>
  )
}
