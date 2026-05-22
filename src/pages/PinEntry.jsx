import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGetMembersQuery } from '../store/api/membersApi'
import { useLoginMutation } from '../store/api/authApi'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Shared/Avatar'

export default function PinEntry() {
  const { memberId } = useParams()
  const navigate = useNavigate()
  const { loginMember, loginCaptain } = useAuth()

  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  const isCaptain = memberId === 'captain'

  // Only fetch members when logging in as a member (to show the avatar)
  const { data: members = [] } = useGetMembersQuery(undefined, { skip: isCaptain })
  const member = isCaptain ? null : members.find(m => m.id === memberId)

  const [login, { isLoading }] = useLoginMutation()

  function handleKey(k) {
    if (isLoading) return
    if (k === 'back') { setPin(p => p.slice(0, -1)); setError(''); return }
    if (pin.length >= 4) return
    const next = pin + k
    setPin(next)
    setError('')
    if (next.length === 4) setTimeout(() => checkPin(next), 120)
  }

  async function checkPin(entered) {
    try {
      const body = isCaptain
        ? { role: 'captain', pin: entered }
        : { role: 'member', memberId, pin: entered }

      const result = await login(body).unwrap()

      if (result.role === 'captain') {
        loginCaptain()
        navigate('/captain')
      } else {
        loginMember(result.memberId)
        navigate(`/member/${result.memberId}`)
      }
    } catch (err) {
      const msg = err?.data?.error || 'Incorrect PIN. Try again.'
      setError(msg)
      setPin('')
    }
  }

  // If navigated directly to /pin/:id for a non-existent member, go home
  if (!isCaptain && members.length > 0 && !member) {
    navigate('/')
    return null
  }

  const keys = ['1','2','3','4','5','6','7','8','9','back','0','']

  return (
    <div className="screen-container flex flex-col items-center justify-center max-w-xs">
      <button
        onClick={() => navigate('/')}
        className="self-start mb-6 flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-300 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="flex flex-col items-center gap-3 mb-8 w-full">
        {isCaptain ? (
          <div className="w-16 h-16 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center">
            <svg className="w-7 h-7 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
        ) : member ? (
          <Avatar member={member} size="lg" />
        ) : (
          <div className="w-16 h-16 rounded-full bg-stone-800 animate-pulse" />
        )}
        <div className="text-center">
          <div className="font-semibold text-stone-100">{isCaptain ? 'Captain' : (member?.name ?? '…')}</div>
          <div className="text-xs text-stone-500 mt-0.5">Enter your 4-digit PIN</div>
        </div>
      </div>

      <div className="flex gap-4 mb-3">
        {[0,1,2,3].map(i => (
          <div key={i} className={`w-3 h-3 rounded-full border transition-all duration-150 ${
            i < pin.length ? 'bg-amber-400 border-amber-400 scale-110' : 'bg-transparent border-stone-600'
          }`} />
        ))}
      </div>

      <div className="h-5 mb-5">
        {error && <p className="text-xs text-red-400 text-center">{error}</p>}
      </div>

      <div className="grid grid-cols-3 gap-3 w-full">
        {keys.map((k, i) => {
          if (k === '') return <div key={i} />
          if (k === 'back') return (
            <button key={i} onClick={() => handleKey('back')} className="key-btn" disabled={isLoading}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
              </svg>
            </button>
          )
          return (
            <button key={i} onClick={() => handleKey(k)} className="key-btn font-mono" disabled={isLoading}>
              {k}
            </button>
          )
        })}
      </div>

      {isLoading && (
        <p className="text-xs text-stone-500 mt-4 animate-pulse">Checking PIN…</p>
      )}
    </div>
  )
}
