'use client'
import { useEffect, useState } from 'react'
import Avatar from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import type { Person } from '@/types/db'

export default function HostCard({ hostId, host }: { hostId: string; host?: Person | null }) {
  const [done, setDone] = useState(0)
  useEffect(() => {
    createClient().from('offers').select('id', { count: 'exact', head: true })
      .eq('host_id', hostId).eq('cancelled', false).lt('ends_at', new Date().toISOString())
      .then(({ count }) => setDone(count ?? 0))
  }, [hostId])
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
      <Avatar path={host?.avatar_path} size={48} name={host?.name} />
      <div>
        <p className="font-semibold">{host?.name}</p>
        <p className="text-sm text-muted">Host · {done} completed hangouts</p>
      </div>
    </div>
  )
}
