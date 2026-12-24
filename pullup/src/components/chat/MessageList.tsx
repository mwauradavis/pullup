'use client'
import { useEffect, useRef } from 'react'
import Bubble from '@/components/chat/Bubble'
import SystemNote from '@/components/chat/SystemNote'
import type { Message, Person } from '@/types/db'

export default function MessageList({ messages, people, me }:
  { messages: Message[]; people: Record<string, Person>; me: string }) {
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView() }, [messages])
  return (
    <div className="flex-1 space-y-3 overflow-y-auto py-3">
      {messages.map((m) => m.type === 'system'
        ? <SystemNote key={m.id} text={m.body} />
        : <Bubble key={m.id} message={m} person={people[m.sender_id ?? '']} mine={m.sender_id === me} />)}
      <div ref={end} />
    </div>
  )
}
