import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLogoutMutation } from '../store/api/authApi'
import { useGetMembersQuery, useAddMemberMutation, useRemoveMemberMutation } from '../store/api/membersApi'
import {
  useGetTransactionsQuery,
  useAddTransactionMutation,
  useDecideTransactionMutation,
} from '../store/api/transactionsApi'
import { fmt, initials, MEMBER_COLORS } from '../utils'
import TopBar from '../components/Shared/TopBar'
import Avatar from '../components/Shared/Avatar'
import { TypeBadge, StatusBadge } from '../components/Shared/TransactionBadges'
import SearchBar from '../components/Shared/SearchBar'

// ─── Overview tab ─────────────────────────────────────────────────────────────

function Overview() {
  const { data: members = [], isLoading } = useGetMembersQuery()
  const totalBalance = members.reduce((acc, m) => acc + (m.balance ?? 0), 0)

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(4)].map((_, i) => <div key={i} className="card h-16 animate-pulse bg-stone-800/50" />)}
      </div>
    )
  }

  return (
    <div>
      <div className="metric-card mb-5">
        <p className="text-xs text-stone-500 mb-1">Total pool balance</p>
        <p className={`text-3xl font-mono font-semibold ${totalBalance > 0 ? 'text-stone-100' : 'text-red-400'}`}>
          {fmt(totalBalance)}
        </p>
        <p className="text-xs text-stone-600 mt-1">Sum of all approved member balances</p>
      </div>
      <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-3">Member balances</p>
      <div className="flex flex-col gap-2">
        {members.map(m => (
          <div key={m.id} className="card flex items-center gap-3">
            <Avatar member={m} size="md" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-stone-100">{m.name}</p>
              <p className="text-xs text-stone-500 mt-0.5">
                <span className="text-emerald-500">{fmt(m.credited ?? 0)}</span>
                <span className="text-stone-700 mx-1.5">·</span>
                <span className="text-red-500">{fmt(m.debited ?? 0)}</span>
              </p>
            </div>
            <span className={`font-mono font-medium text-sm ${(m.balance ?? 0) > 0 ? 'text-stone-100' : 'text-red-400'}`}>
              {fmt(m.balance ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Pending approvals tab ────────────────────────────────────────────────────

function PendingApprovals() {
  const { data: members = [] } = useGetMembersQuery()
  const { data: allTxs = [], isLoading } = useGetTransactionsQuery('')
  const [decideTransaction, { isLoading: deciding }] = useDecideTransactionMutation()
  const [decidingId, setDecidingId] = useState(null)

  const pending = allTxs.filter(t => t.status === 'pending')

  async function decide(tx, status) {
    setDecidingId(tx.id)
    try {
      await decideTransaction({ id: tx.id, status }).unwrap()
    } catch (err) {
      alert(err?.data?.error || 'Could not update transaction.')
    } finally {
      setDecidingId(null)
    }
  }

  if (isLoading) {
    return <div className="space-y-3">{[...Array(2)].map((_, i) => <div key={i} className="card h-28 animate-pulse bg-stone-800/50" />)}</div>
  }

  if (!pending.length) {
    return (
      <div className="text-center py-16">
        <div className="w-12 h-12 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center mx-auto mb-3">
          <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-stone-500 text-sm">All caught up — no pending transactions.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {pending.map(t => {
        const member = members.find(m => m.id === t.memberId)
        const busy = decidingId === t.id
        return (
          <div key={t.id} className="card">
            <div className="flex items-center gap-3 mb-3">
              {member
                ? <Avatar member={member} size="sm" />
                : <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-xs text-stone-500">{initials(t.memberName)}</div>
              }
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-stone-100">{t.memberName}</span>
                  <TypeBadge type={t.type} amount={t.amount} />
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  {new Date(t.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
            {t.note && <p className="text-sm text-stone-400 mb-3">"{t.note}"</p>}
            <div className="flex gap-2">
              <button onClick={() => decide(t, 'approved')} disabled={busy} className="btn-success flex-1 text-center">
                {busy ? '…' : '✓ Approve'}
              </button>
              <button onClick={() => decide(t, 'rejected')} disabled={busy} className="btn-danger flex-1 text-center">
                {busy ? '…' : '✕ Reject'}
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── All transactions tab ─────────────────────────────────────────────────────

function AllTransactions() {
  const { data: members = [] } = useGetMembersQuery()
  const [search, setSearch] = useState('')
  const { data: txs = [], isLoading } = useGetTransactionsQuery(search)

  return (
    <div>
      <SearchBar value={search} onChange={setSearch} placeholder="Search by name, note or amount…" />
      {isLoading ? (
        <div className="space-y-1">{[...Array(4)].map((_, i) => <div key={i} className="h-14 animate-pulse bg-stone-800/50 rounded-xl" />)}</div>
      ) : txs.length === 0 ? (
        <div className="text-center text-stone-600 text-sm py-12">
          {search ? 'No transactions match.' : 'No transactions yet.'}
        </div>
      ) : (
        <div className="card divide-y divide-stone-800/60 p-0 overflow-hidden">
          {txs.map(t => {
            const member = members.find(m => m.id === t.memberId)
            return (
              <div key={t.id} className="tx-row px-4">
                {member
                  ? <Avatar member={member} size="sm" />
                  : <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center text-xs text-stone-500">{initials(t.memberName)}</div>
                }
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-200">{t.memberName}</p>
                  <p className="text-xs text-stone-600 truncate">
                    {t.note || '—'} · {new Date(t.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    {t.initiatedBy === 'captain' && <span className="text-amber-500/70"> · by Captain</span>}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <TypeBadge type={t.type} amount={t.amount} />
                  <StatusBadge status={t.status} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Manage members tab ───────────────────────────────────────────────────────

function ManageMembers() {
  const { data: members = [] } = useGetMembersQuery()
  const [addMember, { isLoading: adding }] = useAddMemberMutation()
  const [removeMember] = useRemoveMemberMutation()

  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [colorIdx, setColorIdx] = useState(0)
  const [formError, setFormError] = useState('')
  const [confirmRemove, setConfirmRemove] = useState(null)

  async function handleAddMember() {
    if (!name.trim()) { setFormError('Name is required.'); return }
    if (!/^\d{4}$/.test(pin)) { setFormError('PIN must be exactly 4 digits.'); return }
    setFormError('')
    try {
      await addMember({ name: name.trim(), pin, colorIdx }).unwrap()
      setName(''); setPin(''); setColorIdx(0)
    } catch (err) {
      setFormError(err?.data?.error || 'Failed to add member.')
    }
  }

  async function handleRemoveMember(id) {
    try {
      await removeMember(id).unwrap()
      setConfirmRemove(null)
    } catch (err) {
      alert(err?.data?.error || 'Failed to remove member.')
    }
  }

  return (
    <div>
      <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-3">Add new member</p>
      <div className="card mb-5">
        <div className="mb-3">
          <label className="block text-xs text-stone-500 mb-1.5">Name</label>
          <input value={name} onChange={e => { setName(e.target.value); setFormError('') }} placeholder="e.g. Vikram" className="input-field" />
        </div>
        <div className="mb-3">
          <label className="block text-xs text-stone-500 mb-1.5">4-digit PIN</label>
          <input
            value={pin}
            onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setFormError('') }}
            placeholder="####"
            className="input-field font-mono tracking-widest"
            type="password"
            maxLength={4}
          />
        </div>
        <div className="mb-4">
          <label className="block text-xs text-stone-500 mb-2">Color</label>
          <div className="flex gap-2">
            {MEMBER_COLORS.map((c, i) => (
              <button
                key={i}
                onClick={() => setColorIdx(i)}
                className={`w-7 h-7 rounded-full border-2 transition-all ${colorIdx === i ? 'border-stone-100 scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: c.color }}
              />
            ))}
          </div>
        </div>
        {formError && <p className="text-xs text-red-400 mb-3">{formError}</p>}
        <button onClick={handleAddMember} disabled={adding} className="btn-primary">
          {adding ? 'Adding…' : 'Add member'}
        </button>
      </div>

      <p className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-3">Current members</p>
      <div className="flex flex-col gap-2">
        {members.map(m => (
          <div key={m.id} className="card flex items-center gap-3">
            <Avatar member={m} size="md" />
            <div className="flex-1">
              <p className="text-sm font-medium text-stone-100">{m.name}</p>
              <p className="text-xs text-stone-600 font-mono">PIN: ••••</p>
            </div>
            {confirmRemove === m.id ? (
              <div className="flex gap-2">
                <button onClick={() => handleRemoveMember(m.id)} className="btn-danger text-xs py-1.5 px-2.5">Remove</button>
                <button onClick={() => setConfirmRemove(null)} className="btn-ghost text-xs py-1.5 px-2.5">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setConfirmRemove(m.id)} className="text-stone-600 hover:text-red-400 transition-colors p-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>

      <CaptainTransaction members={members} />
    </div>
  )
}

// ─── Captain direct transaction ───────────────────────────────────────────────

function CaptainTransaction({ members }) {
  const [addTransaction, { isLoading: submitting }] = useAddTransactionMutation()
  const [open, setOpen] = useState(false)
  const [memberId, setMemberId] = useState('')
  const [txType, setTxType] = useState('credit')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit() {
    const amt = parseFloat(amount)
    if (!memberId) { setError('Select a member.'); return }
    if (!amt || amt <= 0) { setError('Enter a valid amount.'); return }
    setError('')
    try {
      await addTransaction({ memberId, type: txType, amount: amt, note: note.trim() || 'Captain adjustment' }).unwrap()
      setAmount(''); setNote(''); setMemberId(''); setDone(true)
      setTimeout(() => { setDone(false); setOpen(false) }, 2000)
    } catch (err) {
      setError(err?.data?.error || 'Transaction failed.')
    }
  }

  return (
    <div className="mt-5">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between p-4 rounded-2xl border border-amber-400/20 bg-amber-400/5 hover:bg-amber-400/10 transition-colors">
        <div className="flex items-center gap-2.5">
          <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-medium text-amber-400">Direct member transaction</span>
        </div>
        <svg className={`w-4 h-4 text-amber-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="card mt-2">
          {done && (
            <div className="flex items-center gap-2 mb-4 p-3 bg-emerald-950 border border-emerald-900 rounded-xl text-sm text-emerald-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Transaction applied successfully.
            </div>
          )}
          <div className="mb-3">
            <label className="block text-xs text-stone-500 mb-1.5">Member</label>
            <select value={memberId} onChange={e => { setMemberId(e.target.value); setError('') }} className="input-field">
              <option value="">Select member…</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label className="block text-xs text-stone-500 mb-2">Type</label>
            <div className="grid grid-cols-2 gap-2">
              {['credit', 'debit'].map(t => (
                <button key={t} onClick={() => { setTxType(t); setError('') }}
                  className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${txType === t
                    ? t === 'credit' ? 'bg-emerald-950 text-emerald-400 border-emerald-800' : 'bg-red-950 text-red-400 border-red-800'
                    : 'bg-transparent text-stone-500 border-stone-800 hover:border-stone-700'}`}>
                  {t === 'credit' ? '+ Credit' : '− Debit'}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-3">
            <label className="block text-xs text-stone-500 mb-1.5">Amount (₹)</label>
            <input type="number" value={amount} onChange={e => { setAmount(e.target.value); setError('') }} placeholder="0" className="input-field font-mono" />
          </div>
          <div className="mb-4">
            <label className="block text-xs text-stone-500 mb-1.5">Note</label>
            <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder="Reason for adjustment…" className="input-field" />
          </div>
          {error && <p className="text-xs text-red-400 mb-3">{error}</p>}
          <button onClick={submit} disabled={submitting} className="btn-primary">
            {submitting ? 'Applying…' : 'Apply transaction'}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'pending', label: 'Pending' },
  { id: 'all', label: 'All transactions' },
  { id: 'manage', label: 'Members' },
]

export default function CaptainDashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [logoutApi] = useLogoutMutation()
  const [tab, setTab] = useState('overview')

  // Pending badge count — from the full transactions list
  const { data: allTxs = [] } = useGetTransactionsQuery('')
  const pendingCount = allTxs.filter(t => t.status === 'pending').length

  async function handleSignOut() {
    try { await logoutApi().unwrap() } catch {}
    logout()
    navigate('/')
  }

  return (
    <div className="screen-container">
      <TopBar title="Captain dashboard" subtitle="Admin view" onSignOut={handleSignOut} />

      <div className="flex border-b border-stone-800 mb-5 overflow-x-auto scrollbar-none">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`tab-item whitespace-nowrap ${tab === t.id ? 'active' : ''}`}>
            {t.label}
            {t.id === 'pending' && pendingCount > 0 && (
              <span className="ml-1.5 text-xs bg-amber-400/20 text-amber-400 rounded-full px-1.5 py-0.5">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {tab === 'overview' && <Overview />}
      {tab === 'pending' && <PendingApprovals />}
      {tab === 'all' && <AllTransactions />}
      {tab === 'manage' && <ManageMembers />}
    </div>
  )
}
