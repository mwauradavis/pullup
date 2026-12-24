'use client'
import { useState } from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Sheet from '@/components/ui/Sheet'
import { Textarea } from '@/components/ui/Input'
import { createClient } from '@/lib/supabase/client'

export default function ReportSheet({ offerId, targetId }: { offerId: string; targetId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [status, setStatus] = useState('')
  async function send() {
    const { error } = await createClient().from('reports')
      .insert({ offer_id: offerId, target_id: targetId, reason })
    setStatus(error ? error.message : 'Report sent.')
    if (!error) setReason('')
  }
  return (
    <>
      <button onClick={() => { setOpen(true); setStatus('') }} className="text-sm text-muted underline">Report</button>
      <Link href="/safety" className="text-sm text-muted underline">Safety and emergency</Link>
      <Sheet open={open} onClose={() => setOpen(false)} title="Send a report">
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What happened?" />
        {status && <p role="status">{status}</p>}
        <Button onClick={send} disabled={!reason.trim()}>Send report</Button>
      </Sheet>
    </>
  )
}
