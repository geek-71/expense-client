import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import { Provider } from 'react-redux'
import store from './store'
import { AuthProvider } from './context/AuthContext'
import { MemberRoute, CaptainRoute } from './components/Shared/ProtectedRoute'
import AppInit from './components/Shared/AppInit'
import ProfileSelect from './pages/ProfileSelect'
import PinEntry from './pages/PinEntry'
import MemberDashboard from './pages/MemberDashboard'
import CaptainDashboard from './pages/CaptainDashboard'

function ProtectedMember() {
  const { memberId } = useParams()
  return (
    <MemberRoute memberId={memberId}>
      <MemberDashboard />
    </MemberRoute>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <BrowserRouter>
          {/* Fires GET /api/auth/me on load to restore session from cookie */}
          <AppInit />
          <div className="min-h-dvh bg-stone-950">
            <Routes>
              <Route path="/" element={<ProfileSelect />} />
              <Route path="/pin/:memberId" element={<PinEntry />} />
              <Route path="/member/:memberId" element={<ProtectedMember />} />
              <Route
                path="/captain"
                element={
                  <CaptainRoute>
                    <CaptainDashboard />
                  </CaptainRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </Provider>
  )
}
