import { initials } from '../../utils'

export default function Avatar({ name, color, bg, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-14 h-14 text-lg',
  }
  return (
    <div
      className={`rounded-full flex items-center justify-center font-medium flex-shrink-0 ${sizes[size]} ${className}`}
      style={{ background: bg, color }}
    >
      {initials(name)}
    </div>
  )
}
