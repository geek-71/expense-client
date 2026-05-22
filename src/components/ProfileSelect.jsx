import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from './shared/Avatar'

export default function ProfileSelect() {
  const { state, CAPTAIN } = useApp()
  const navigate = useNavigate()

  const handleSelect = (id) => {
    navigate(`/pin/${id}`)
  }

  return (
    <div className="min-h-screen bg-[#f5f4f0] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-900 mb-4">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Roommate Tracker</h1>
          <p className="text-sm text-gray-500 mt-1">Who are you?</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          {state.members.map(m => (
            <button
              key={m.id}
              onClick={() => handleSelect(m.id)}
              className="bg-white border border-gray-200 rounded-2xl p-4 text-center hover:border-gray-400 hover:shadow-sm transition-all group"
            >
              <Avatar name={m.name} color={m.color} bg={m.bg} size="lg" className="mx-auto mb-2" />
              <div className="text-sm font-medium text-gray-800">{m.name}</div>
            </button>
          ))}
        </div>

        <button
          onClick={() => handleSelect('captain')}
          className="w-full bg-gray-900 text-white rounded-2xl p-4 flex items-center justify-center gap-3 hover:bg-gray-800 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-medium">★</div>
          <div className="text-left">
            <div className="text-sm font-medium">Captain</div>
            <div className="text-xs text-gray-400">Admin access</div>
          </div>
        </button>
      </div>
    </div>
  )
}
