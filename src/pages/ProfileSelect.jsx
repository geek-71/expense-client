import { useNavigate } from 'react-router-dom'
import { useGetMembersQuery } from '../store/api/membersApi'
import Avatar from '../components/Shared/Avatar'

export default function ProfileSelect() {
  const navigate = useNavigate()
  const { data: members = [], isLoading, isError } = useGetMembersQuery()

  return (
    <div className="screen-container flex flex-col">
      {/* Header */}
      <div className="text-center mb-8 mt-4">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center">
            <svg className="w-4 h-4 text-stone-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-stone-100">Roommate Tracker</h1>
        <p className="text-sm text-stone-500 mt-1.5">Select your profile to continue</p>
      </div>

      {/* Member grid */}
      {isLoading && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-stone-800/50" />
          ))}
        </div>
      )}

      {isError && (
        <div className="card mb-4 text-center py-6">
          <p className="text-sm text-red-400 mb-1">Could not reach the server.</p>
          <p className="text-xs text-stone-600">Make sure the backend is running on port 3001.</p>
        </div>
      )}

      {!isLoading && !isError && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {members.length === 0 && (
            <div className="col-span-2 card text-center py-8">
              <p className="text-sm text-stone-500">No members yet.</p>
              <p className="text-xs text-stone-600 mt-1">Sign in as Captain to add members.</p>
            </div>
          )}
          {members.map(member => (
            <button
              key={member.id}
              onClick={() => navigate(`/pin/${member.id}`)}
              className="card flex flex-col items-center py-5 gap-3 hover:border-stone-700 hover:bg-stone-800/60 transition-all duration-150 active:scale-98"
            >
              <Avatar member={member} size="lg" />
              <span className="font-medium text-stone-100 text-sm">{member.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Captain entry */}
      <div className="mt-auto pt-4 border-t border-stone-800">
        <button
          onClick={() => navigate('/pin/captain')}
          className="w-full flex items-center gap-3 p-4 rounded-2xl border border-stone-800 hover:border-stone-700 hover:bg-stone-900 transition-all duration-150"
        >
          <div className="w-10 h-10 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div className="text-left">
            <div className="text-sm font-medium text-stone-200">Captain</div>
            <div className="text-xs text-stone-500">Admin access</div>
          </div>
          <svg className="w-4 h-4 text-stone-600 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
