'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import ChatInput from '@/components/chat/ChatInput'
import MessageList from '@/components/chat/MessageList'
import Toast from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'
import type { Message, Person } from '@/types/db'

export default function ChatPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [me, setMe] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [people, setPeople] = useState<Record<string, Person>>({})
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    setMe(user!.id)
    const { data: member } = await supabase.from('attendees').select('user_id')
      .eq('offer_id', id).eq('user_id', user!.id).maybeSingle()
    if (!member) return router.replace(`/offer/${id}`)
    const { data, error } = await supabase.from('messages').select('*')
      .eq('offer_id', id).order('id', { ascending: false }).limit(200)
    if (error) return setError(error.message)
    const { data: blocks } = await supabase.from('blocks').select('blocked_id')
    const hidden = new Set((blocks ?? []).map((b) => b.blocked_id))
    const list = (data as Message[]).reverse().filter((m) => !hidden.has(m.sender_id))
    setMessages(list)
    const ids = [...new Set(list.map((m) => m.sender_id).filter(Boolean))] as string[]
    if (ids.length) {
      const { data: profiles } = await supabase.from('profiles').select('id,name,avatar_path').in('id', ids)
      setPeople(Object.fromEntries((profiles ?? []).map((p) => [p.id, p])))
    }
  }, [id, router])

  useEffect(() => {
    const supabase = createClient()
    load()
    const channel = supabase.channel(`chat-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `offer_id=eq.${id}` }, () => load())
      // every join, leave or removal updates the plan, so re-check membership
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'offers', filter: `id=eq.${id}` }, () => load())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [id, load])

  async function send(body: string) {
    const { error } = await createClient().from('messages').insert({ offer_id: id, sender_id: me, body })
    if (error) { setError("Message not sent."); load(); return false }
    setError('')
    load()
    return true
  }

  return (
    <main className="flex h-dvh flex-col">
      <header className="border-b border-line py-3"><Link href={`/offer/${id}`}>← Plan chat</Link></header>
      <MessageList messages={messages} people={people} me={me} />
      <Toast message={error} />
      <ChatInput onSend={send} />
    </main>
  )
}
