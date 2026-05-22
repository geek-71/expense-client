import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { useGetMeQuery } from '../../store/api/authApi'
import { useAuth } from '../../context/AuthContext'

/**
 * Rendered once at the root. Fires GET /api/auth/me immediately.
 * If the server returns a valid session (cookie still alive),
 * the auth slice picks it up via extraReducers and the AuthContext
 * is updated so protected routes stay accessible across soft refreshes.
 *
 * This renders nothing — it's purely a side-effect component.
 */
export default function AppInit() {
  const { data: me } = useGetMeQuery()
  const { loginMember, loginCaptain } = useAuth()

  useEffect(() => {
    if (!me) return
    if (me.role === 'captain') loginCaptain()
    else if (me.role === 'member') loginMember(me.memberId)
  }, [me]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
