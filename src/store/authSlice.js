import { createSlice } from '@reduxjs/toolkit'
import { authApi } from './api/authApi'

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    // null = not yet checked | false = checked, not logged in | object = logged in
    session: null,
    checked: false,   // true once getMe has resolved (success or 401)
  },
  reducers: {
    // Called explicitly on logout
    clearSession(state) {
      state.session = null
      state.checked = true
    },
  },
  extraReducers: builder => {
    // When getMe succeeds — restore session from server cookie
    builder.addMatcher(
      authApi.endpoints.getMe.matchFulfilled,
      (state, action) => {
        state.session = action.payload
        state.checked = true
      }
    )
    // When getMe returns 401 — no active session
    builder.addMatcher(
      authApi.endpoints.getMe.matchRejected,
      (state) => {
        state.session = null
        state.checked = true
      }
    )
    // When login succeeds — set the session immediately
    builder.addMatcher(
      authApi.endpoints.login.matchFulfilled,
      (state, action) => {
        state.session = action.payload
        state.checked = true
      }
    )
    // When logout succeeds — clear session
    builder.addMatcher(
      authApi.endpoints.logout.matchFulfilled,
      (state) => {
        state.session = null
        state.checked = true
      }
    )
  },
})

export const { clearSession } = authSlice.actions

// Selectors
export const selectSession = state => state.auth.session
export const selectChecked = state => state.auth.checked
export const selectIsCapture = state => state.auth.session?.role === 'captain'
export const selectIsMember = state => state.auth.session?.role === 'member'
export const selectCurrentMemberId = state => state.auth.session?.memberId ?? null

export default authSlice.reducer
