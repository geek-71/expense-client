import { useState } from 'react'
import { useApp, useMemberBalance } from '../../context/AppContext'
import { fmt, nowISO } from '../../utils'

export default function AddTransaction({ member, onSuccess }) {
  const { state, dispatch } = useApp()
  const balance = useMemberBalance(member.id)
  const [type, setType] = useState('credit')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    setError('')
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) { setError('Enter a valid amount.'); return }
    if (type === 'debit') {
      if (amt >= balance.balance) {
        setError(`Blocked: your balance is ${fmt(balance.balance)}. Debiting ₹${amt.toFixed(0)} would reach zero or go negative.`)
        return
      }
    }

    dispatch({
      type: 'ADD_TRANSACTION',
      payload: {
        id: 't' + state.nextId,
        memberId: member.id,
        memberName: member.name,
        type,
        amount: amt,
        note: note.trim(),
        status: 'pending',
        date: nowISO(),
        initiatedBy: 'self',
      },
    })

    setAmount('')
    setNote('')
    setSubmitted(true)
    setTimeout(() => { setSubmitted(false); onSuccess?.() }, 1200)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
          <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div className="text-sm font-medium text-gray-700">Submitted for approval</div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <div className="mb-4">
        <div className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wider">Transaction type</div>
        <div className="grid grid-cols-2 gap-2">
          {['credit', 'debit'].map(t => (
            <button
              key={t}
              onClick={() => { setType(t); setError('') }}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                type === t
                  ? t === 'credit'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              {t === 'credit' ? '+ Credit' : '− Debit'}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3">
        <label className="text-xs text-gray-500 font-medium uppercase tracking-wider">Amount (₹)</label>
        <input
          type="number"
          value={amount}
          onChange={e => { setAmount(e.target.value); setError('') }}
          placeholder="0"
          min="1"
          className="w-full mt-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-400 transition-colors font-mono"
        />
      </div>

      <div className="mb-4">
        <label className="text-xs text-gray-500 font-medium uppercase tracking-wider">Note</label>
        <input
          type="text"
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="e.g. Grocery run, Rent contribution"
          className="w-full mt-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-400 transition-colors"
        />
      </div>

      {error && <div className="text-xs text-red-500 mb-3 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{error}</div>}

      <button
        onClick={handleSubmit}
        className="w-full bg-gray-900 text-white rounded-xl py-2.5 text-sm font-medium hover:bg-gray-800 transition-colors"
      >
        Submit for approval
      </button>
    </div>
  )
}
