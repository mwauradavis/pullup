'use client'
import { useState } from 'react'

export default function ChatInput({ onSend }: { onSend: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState('')
  return (
    <form className="flex gap-2 py-3" onSubmit={async (e) => {
      e.preventDefault()
      const body = text.trim()
      if (!body) return
      setText('')
      if (!(await onSend(body))) setText(body)
    }}>
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000}
        placeholder="Message the group"
        className="min-w-0 flex-1 rounded-full border border-line bg-surface px-4 py-3 outline-none focus:border-violet" />
      <button className="rounded-full bg-lime px-5 font-semibold text-bg">Send</button>
    </form>
  )
}
