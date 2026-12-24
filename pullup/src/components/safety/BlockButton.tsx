'use client'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function BlockButton({ userId, label = 'Block host' }: { userId: string; label?: string }) {
  const router = useRouter()
  async function block() {
    if (!confirm("Block this person? You won't see their plans.")) return
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('blocks').insert({ blocker_id: user!.id, blocked_id: userId })
    if (error && error.code !== '23505') return alert(error.message)
    router.push('/')
  }
  return <button onClick={block} className="text-sm text-coral underline">{label}</button>
}
