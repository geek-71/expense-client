import { MEMBER_COLORS, initials } from '../../utils'

export default function Avatar({ member, size = 'md' }) {
  const c = MEMBER_COLORS[member.colorIdx % MEMBER_COLORS.length]
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg' }
  return (
    <div className={`avatar ${sizes[size]}`} style={{ backgroundColor: c.bg, color: c.color }}>
      {initials(member.name)}
    </div>
  )
}
