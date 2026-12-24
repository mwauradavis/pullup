'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import BlockButton from '@/components/safety/BlockButton'
import ReportSheet from '@/components/safety/ReportSheet'
import Avatar from '@/components/ui/Avatar'
import Toast from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'
import type { Person } from '@/types/db'

type Row = { user_id: string; role?: string; profiles: Person }

export default function MembersPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [me, setMe] = useState('')
  const [members, setMembers] = useState<Row[]>([])
  const [removed, setRemoved] = useState<Row[]>([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    setMe(user!.id)
    const { data } = await supabase.from('attendees').select('user_id,role,profiles(name,avatar_path)').eq('offer_id', id)
    if (!data?.length) return router.replace(`/offer/${id}`)
    setMembers(data as unknown as Row[])
    const out = await supabase.from('removals').select('user_id,profiles(name,avatar_path)').eq('offer_id', id)
    setRemoved((out.data ?? []) as unknown as Row[])
  }, [id, router])

  useEffect(() => { load() }, [load])

  const isHost = members.some((m) => m.user_id === me && m.role === 'host')

  async function act(fn: 'remove_member' | 'make_host' | 'allow_back', target: string, question: string) {
    if (!confirm(question)) return
    const { error } = await createClient().rpc(fn, { o: id, target })
    setError(error?.message ?? '')
    load()
  }

  return (
    <main className="space-y-3 py-4">
      <Link href={`/offer/${id}`} className="text-muted">← Back to plan</Link>
      <h1 className="font-display text-3xl font-bold">Who's in</h1>
      <Toast message={error} />
      {members.map((m) => (
        <div key={m.user_id} className="rounded-2xl border border-line bg-surface p-3">
          <div className="flex items-center gap-3">
            <Avatar path={m.profiles.avatar_path} />
            <span>{m.profiles.name}</span>
            <span className={`ml-auto rounded-full px-2 py-1 text-xs ${m.role === 'host' ? 'bg-lime text-bg' : 'bg-card text-muted'}`}>
              {m.role === 'host' ? 'Host' : 'Member'}
            </span>
          </div>
          {m.user_id !== me && (
            <div className="mt-3 flex flex-wrap gap-4">
              <ReportSheet offerId={id} targetId={m.user_id} />
              <BlockButton userId={m.user_id} label="Block" />
            </div>
          )}
          {isHost && m.user_id !== me && (
            <div className="mt-3 flex gap-4 text-sm">
              <button className="text-coral" onClick={() => act('remove_member', m.user_id, `Remove ${m.profiles.name}?`)}>Remove</button>
              <button className="text-violet" onClick={() => act('make_host', m.user_id, `Make ${m.profiles.name} the host?`)}>Make host</button>
            </div>
          )}
        </div>
      ))}
      {isHost && removed.length > 0 && <h2 className="pt-3 text-muted">Removed</h2>}
      {isHost && removed.map((r) => (
        <div key={r.user_id} className="flex items-center gap-3 p-3">
          <Avatar path={r.profiles.avatar_path} />
          <span>{r.profiles.name}</span>
          <button className="ml-auto text-sm text-violet" onClick={() => act('allow_back', r.user_id, `Let ${r.profiles.name} rejoin?`)}>Allow back</button>
        </div>
      ))}
    </main>
  )
}
