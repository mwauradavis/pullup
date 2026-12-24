'use client'
import { useState } from 'react'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'

export default function JoinButton({ offerId, joined, full, onChange }:
  { offerId: string; joined: boolean; full: boolean; onChange: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function toggle() {
    setBusy(true); setError('')
    const { error } = await createClient().rpc(joined ? 'leave_offer' : 'join_offer', { o: offerId })
    if (error) setError(error.message)
    setBusy(false)
    onChange()
  }
  return (
    <>
      <Toast message={error} />
      <Button variant={joined ? 'ghost' : 'primary'} disabled={busy || (!joined && full)} onClick={toggle}>
        {joined ? 'Leave plan' : full ? 'Packed' : "I'm in"}
      </Button>
    </>
  )
}
