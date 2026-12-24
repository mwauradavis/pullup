'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const path = usePathname()
  const [ready, setReady] = useState(false)

  // No profile (and so no photo) means no entry
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return router.replace('/login')
      const { data } = await supabase.from('profiles').select('id').eq('id', user.id).maybeSingle()
      if (!data) return router.replace('/onboarding')
      setReady(true)
    })
  }, [router])

  if (!ready) return <p className="py-20 text-center text-muted">Loading…</p>
  const inChat = path.endsWith('/chat')
  const item = (href: string, label: string) => (
    <Link href={href} className={path === href ? 'font-semibold text-lime' : 'text-muted'}>{label}</Link>
  )
  return (
    <>
      <div className={inChat ? '' : 'pb-28'}>{children}</div>
      {!inChat && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface">
          <div className="mx-auto flex max-w-md items-center justify-around py-3">
            {item('/', 'Lobby')}
            <Link href="/create" aria-label="Create a plan"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-lime text-2xl text-bg shadow-[0_0_20px_rgba(198,255,74,0.4)]">+</Link>
            {item('/plans', 'My plans')}
            {item('/me', 'Me')}
          </div>
        </nav>
      )}
    </>
  )
}
