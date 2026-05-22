import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from './shared/Avatar'

export default function PinEntry() {
  const { memberId } = useParams()
  const { state, CAPTAIN } = useApp()
  const navigate = useNavigate()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  const isCaptain = memberId === 'captain'
  const person = isCaptain ? CAPTAIN : state.members.find(m => m.id === memberId)

  if (!person) {
    navigate('/')
    return null
  }

  const handleKey = (k) => {
    if (k === 'back') {
      setPin(p => p.slice(0, -1))
      setError('')
      return
    }
    if (pin.length >= 4) return
    const next = pin + k
    setPin(next)
    setError('')
    if (next.length === 4) {
      setTimeout(() => checkPin(next), 120)
    }
  }

  const checkPin = (entered) => {
    if (entered === person.pin) {
      if (isCaptain) navigate('/captain')
      else navigate(`/member/${memberId}`)
    } else {
      setShake(true)
      setError('Incorrect PIN. Try again.')
      setPin('')
      setTimeout(() => setShake(false), 500)
    }
  }

  const keys = ['1','2','3','4','5','6','7','8','9','back','0','']

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-xs">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="text-center mb-8">
          {isCaptain ? (
            <div className="w-14 h-14 rounded-full bg-gray-900 flex items-center justify-center text-white text-xl mx-auto mb-3">★</div>
          ) : (
            <Avatar name={person.name} color={person.color} bg={person.bg} size="xl" className="mx-auto mb-3" />
          )}
          <div className="text-base font-semibold text-gray-900">{person.name}</div>
          <div className="text-sm text-gray-500">Enter your PIN</div>
        </div>

        <div className={`flex justify-center gap-3 mb-2 ${shake ? 'animate-[wiggle_0.4s_ease]' : ''}`}>
          {[0,1,2,3].map(i => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full border-2 transition-all duration-150 ${
                i < pin.length ? 'bg-gray-900 border-gray-900' : 'border-gray-400 bg-transparent'
              }`}
            />
          ))}
        </div>

        {error && <div className="text-center text-xs text-red-500 mb-4">{error}</div>}
        {!error && <div className="mb-4" />}

        <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
          {keys.map((k, i) => {
            if (k === '') return <div key={i} />
            return (
              <button
                key={i}
                onClick={() => handleKey(k)}
                className={`rounded-2xl py-4 text-lg font-medium transition-all active:scale-95 ${
                  k === 'back'
                    ? 'bg-white border border-gray-200 text-gray-600 text-sm hover:bg-gray-50'
                    : 'bg-white border border-gray-200 text-gray-900 hover:border-gray-400 hover:shadow-sm'
                }`}
              >
                {k === 'back' ? '⌫' : k}
              </button>
            )
          })}
        </div>
      </div>

      <style>{`
        @keyframes wiggle {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)}
          40%{transform:translateX(8px)}
          60%{transform:translateX(-5px)}
          80%{transform:translateX(5px)}
        }
      `}</style>
    </div>
  )
}
