import { useNavigate } from 'react-router-dom'

export default function TopBar({ title, subtitle, onSignOut }) {
  const navigate = useNavigate()
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-lg font-semibold text-stone-100">{title}</h1>
        {subtitle && <p className="text-sm text-stone-500 mt-0.5">{subtitle}</p>}
      </div>
      <button onClick={onSignOut || (() => navigate('/'))} className="btn-ghost text-xs">Sign out</button>
    </div>
  )
}
