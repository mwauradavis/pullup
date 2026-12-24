import Link from 'next/link'
import { SUPPORT_EMAIL } from '@/lib/contact'

// Draft starter text. Add your name and contact, and have it checked.
export default function PrivacyPage() {
  return (
    <main className="space-y-4 py-6">
      <Link href="/login" className="text-muted">← Back</Link>
      <h1 className="font-display text-3xl font-bold">Privacy (draft)</h1>
      <p>We collect your phone number, name, photo, birth date, plans, messages, reports and, if you allow it, location.</p>
      <p>Your name and photo are visible to signed-in users. The exact meeting spot is visible only to plan members.</p>
      <p>You can delete your account from the Me page. Contact: {SUPPORT_EMAIL}.</p>
    </main>
  )
}
