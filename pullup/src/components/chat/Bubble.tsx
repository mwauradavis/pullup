import Avatar from '@/components/ui/Avatar'
import type { Message, Person } from '@/types/db'

export default function Bubble({ message, person, mine }:
  { message: Message; person?: Person; mine: boolean }) {
  const time = new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return (
    <div className={`flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
      <Avatar path={person?.avatar_path} size={28} />
      <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${mine ? 'bg-violet text-bg' : 'bg-card'}`}>
        {!mine && <p className="text-xs font-semibold text-violet">{person?.name ?? 'Former member'}</p>}
        <p className="break-words">{message.body}</p>
        <p className="text-right text-[10px] opacity-60">{time}</p>
      </div>
    </div>
  )
}
