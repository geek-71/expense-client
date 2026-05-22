import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGetMemberTransactionsQuery, useAddTransactionMutation } from '../store/api/transactionsApi'
import { useGetMembersQuery } from '../store/api/membersApi'
import { useLogoutMutation } from '../store/api/authApi'
import { useAuth } from '../context/AuthContext'
import { fmt } from '../utils'
import TopBar from '../components/Shared/TopBar'
import { TypeBadge, StatusBadge } from '../components/Shared/TransactionBadges'
import SearchBar from '../components/Shared/SearchBar'

export default function MemberDashboard() {
  const { memberId } = useParams()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [tab, setTab] = useState('add')
  const [txType, setTxType] = useState('credit')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Member info — from the members list
  const { data: members = [] } = useGetMembersQuery()
  const member = members.find(m => m.id === memberId)

  // Transactions + balance for this member
  const { data, isLoading: txLoading } = useGetMemberTransactionsQuery({ memberId, search })
  const transactions = data?.transactions ?? []
  const balance = data?.balance ?? { credited: 0, debited: 0, balance: 0 }

  const [addTransaction, { isLoading: submitting }] = useAddTransactionMutation()
  const [logoutApi] = useLogoutMutation()

  async function handleSignOut() {
    try { await logoutApi().unwrap() } catch {}
    logout()
    navigate('/')
  }

  async function submitTx() {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) { setError('Enter a valid amount.'); return }
    setError('')
    try {
      await addTransaction({ memberId, type: txType, amount: amt, note }).unwrap()
      setAmount('')
      setNote('')
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 2500)
      setTab('history')
    } catch (err) {
      setError(err?.data?.error || 'Failed to submit transaction.')
    }
  }

  const pendingCount = transactions.filter(t => t.status === 'pending').length

  return (
    <div className="screen-container">
      <TopBar
        title={member?.name ?? '…'}
        subtitle="My dashboard"
        onSignOut={handleSignOut}
      />

      {/* Balance metrics */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="metric-card">
          <p className="text-xs text-stone-500 mb-1">Total credited</p>
          <p className="text-lg font-mono font-medium text-emerald-400">{fmt(balance.credited)}</p>
        </div>
        <div className="metric-card">
          <p className="text-xs text-stone-500 mb-1">Total debited</p>
          <p className="text-lg font-mono font-medium text-red-400">{fmt(balance.debited)}</p>
        </div>
      </div>
      <div className="metric-card mb-5">
        <p className="text-xs text-stone-500 mb-1">Current balance</p>
        <p className={`text-3xl font-mono font-semibold ${balance.balance > 0 ? 'text-stone-100' : 'text-red-400'}`}>
          {fmt(balance.balance)}
        </p>
        <p className="text-xs text-stone-600 mt-1">Only approved transactions counted</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-800 mb-5">
        <button onClick={() => setTab('add')} className={`tab-item ${tab === 'add' ? 'active' : ''}`}>Add transaction</button>
        <button onClick={() => setTab('history')} className={`tab-item ${tab === 'history' ? 'active' : ''}`}>
          History
          {pendingCount > 0 && (
            <span className="ml-1.5 text-xs bg-amber-400/20 text-amber-400 rounded-full px-1.5 py-0.5">{pendingCount}</span>
          )}
        </button>
      </div>

      {/* Add transaction panel */}
      {tab === 'add' && (
        <div className="card">
          {submitted && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-emerald-950 border border-emerald-900 rounded-xl text-sm text-emerald-400">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Transaction submitted for captain approval.
            </div>
          )}
          <div className="mb-4">
            <label className="block text-xs text-stone-500 mb-2">Transaction type</label>
            <div className="grid grid-cols-2 gap-2">
              {['credit', 'debit'].map(t => (
                <button key={t} onClick={() => { setTxType(t); setError('') }}
                  className={`py-2.5 rounded-xl text-sm font-medium border transition-all duration-150 ${
                    txType === t
                      ? t === 'credit' ? 'bg-emerald-950 text-emerald-400 border-emerald-800' : 'bg-red-950 text-red-400 border-red-800'
                      : 'bg-transparent text-stone-500 border-stone-800 hover:border-stone-700'
                  }`}
                >
                  {t === 'credit' ? '+ Credit' : '− Debit'}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs text-stone-500 mb-1.5">Amount (₹)</label>
            <input type="number" value={amount} onChange={e => { setAmount(e.target.value); setError('') }}
              placeholder="0" min="1" className="input-field font-mono" />
          </div>
          <div className="mb-4">
            <label className="block text-xs text-stone-500 mb-1.5">Note</label>
            <input type="text" value={note} onChange={e => setNote(e.target.value)}
              placeholder="e.g. Grocery run, Rent contribution" className="input-field" />
          </div>
          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
          <button onClick={submitTx} disabled={submitting} className="btn-primary">
            {submitting ? 'Submitting…' : 'Submit for approval'}
          </button>
        </div>
      )}

      {/* History panel */}
      {tab === 'history' && (
        <div>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by note or amount…" />
          {txLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => <div key={i} className="card h-14 animate-pulse bg-stone-800/50" />)}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center text-stone-600 text-sm py-12">
              {search ? 'No transactions match your search.' : 'No transactions yet.'}
            </div>
          ) : (
            <div className="card divide-y divide-stone-800/60 p-0 overflow-hidden">
              {transactions.map(t => (
                <div key={t.id} className="tx-row px-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-200 truncate">{t.note || '—'}</p>
                    <p className="text-xs text-stone-600 mt-0.5">
                      {new Date(t.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      {t.initiatedBy === 'captain' && <span className="ml-1.5 text-amber-500/70">· by Captain</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <TypeBadge type={t.type} amount={t.amount} />
                    <StatusBadge status={t.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
