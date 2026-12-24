import Link from 'next/link'
import Avatar from '@/components/ui/Avatar'

export default function TopBar({ freeNow, onToggle, avatar }:
  { freeNow: boolean; onToggle: () => void; avatar?: string }) {
  return (
    <header className="flex items-center gap-3 py-4">
      <h1 className="font-display text-2xl font-bold tracking-tight">
        Pull <span className="text-lime">Up</span>
      </h1>
      <button onClick={onToggle} aria-pressed={freeNow}
        className={`ml-auto rounded-full border px-3 py-2 text-sm ${
          freeNow ? 'border-lime text-lime' : 'border-line text-muted'}`}>
        Free now?
      </button>
      <Link href="/me" aria-label="My profile"><Avatar path={avatar} /></Link>
    </header>
  )
}
