import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Protects /member/:memberId — only the authenticated member may access their own dashboard.
export function MemberRoute({ memberId, children }) {
  const { isAuthorisedMember } = useAuth()
  if (!isAuthorisedMember(memberId)) {
    return <Navigate to="/" replace />
  }
  return children
}

// Protects /captain — only an authenticated captain may access.
export function CaptainRoute({ children }) {
  const { isAuthorisedCaptain } = useAuth()
  if (!isAuthorisedCaptain()) {
    return <Navigate to="/" replace />
  }
  return children
}
