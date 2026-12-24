'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import OtpInput from '@/components/onboarding/OtpInput'
import { createClient } from '@/lib/supabase/client'

export default function VerifyPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [wait, setWait] = useState(60)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const saved = sessionStorage.getItem('phone')
    if (!saved) router.replace('/login')
    else setPhone(saved)
  }, [router])

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  async function verify() {
    setBusy(true); setError('')
    const supabase = createClient()
    const { data, error } = await supabase.auth.verifyOtp({ phone, token: code, type: 'sms' })
    if (error || !data.user) { setBusy(false); return setError(error?.message ?? 'Try again') }
    const { data: profile } = await supabase.from('profiles').select('id').eq('id', data.user.id).maybeSingle()
    router.replace(profile ? '/' : '/onboarding')
  }

  async function resend() {
    setError(''); setWait(60)
    const { error } = await createClient().auth.signInWithOtp({ phone, options: { channel: 'whatsapp' } })
    if (error) setError(error.message)
  }

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-4">
      <h1 className="font-display text-3xl font-bold">Check WhatsApp</h1>
      <p className="text-muted">We sent a code to {phone}</p>
      <OtpInput value={code} onChange={setCode} />
      <Toast message={error} />
      <Button onClick={verify} disabled={busy || code.length !== 6}>Verify</Button>
      <button onClick={resend} disabled={wait > 0} className="text-violet disabled:text-muted">
        {wait > 0 ? `Resend in ${wait}s` : 'Resend code'}
      </button>
    </main>
  )
}
