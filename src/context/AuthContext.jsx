import { createContext, useContext, useState } from 'react'

/**
 * AuthContext holds the in-memory session used by ProtectedRoute guards.
 * The session is also stored in the Redux auth slice (for RTK Query selectors),
 * but ProtectedRoute reads from here to avoid a dependency on Redux in route guards.
 *
 * AppInit syncs the two: when getMe resolves, it calls loginMember/loginCaptain
 * here as well, so a page refresh restores route access if the cookie is alive.
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)

  function loginMember(memberId) {
    setSession({ role: 'member', memberId })
  }

  function loginCaptain() {
    setSession({ role: 'captain' })
  }

  function logout() {
    setSession(null)
  }

  function isAuthorisedMember(memberId) {
    return session?.role === 'member' && session.memberId === memberId
  }

  function isAuthorisedCaptain() {
    return session?.role === 'captain'
  }

  return (
    <AuthContext.Provider value={{ session, loginMember, loginCaptain, logout, isAuthorisedMember, isAuthorisedCaptain }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
