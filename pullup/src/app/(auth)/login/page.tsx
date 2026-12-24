'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Toast from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('+254')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function send(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    const clean = phone.replace(/[\s-]/g, '')
    const { error } = await createClient().auth.signInWithOtp({ phone: clean, options: { channel: 'whatsapp' } })
    setBusy(false)
    if (error) return setError(error.message)
    sessionStorage.setItem('phone', clean)
    router.push('/verify')
  }

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4">
      <h1 className="font-display text-5xl font-bold tracking-tight">Pull <span className="text-lime">Up</span></h1>
      <p className="text-muted">Plans near you. Just say you're in.</p>
      <form onSubmit={send} className="space-y-3">
        <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Phone number" />
        <Toast message={error} />
        <Button disabled={busy || phone.length < 10}>Send code on WhatsApp</Button>
      </form>
      <p className="text-center text-xs text-muted">
        18+ only. By continuing you accept the <Link href="/terms" className="underline">terms</Link> and{' '}
        <Link href="/privacy" className="underline">privacy notice</Link>.
      </p>
    </main>
  )
}
