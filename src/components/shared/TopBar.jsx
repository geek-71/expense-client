export default function TopBar({ title, subtitle, onLogout }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="text-base font-semibold text-gray-900">{title}</div>
        {subtitle && <div className="text-xs text-gray-500 mt-0.5">{subtitle}</div>}
      </div>
      <button
        onClick={onLogout}
        className="text-xs text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-100 transition-colors"
      >
        Sign out
      </button>
    </div>
  )
}
