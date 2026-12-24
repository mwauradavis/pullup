import Link from 'next/link'
import { SUPPORT_EMAIL } from '@/lib/contact'

export default function DeleteAccountPage() {
  return (
    <main className="space-y-4 py-6">
      <h1 className="font-display text-3xl font-bold">Delete your Pull Up account</h1>
      <p><strong>In the app:</strong> open <Link href="/me" className="underline">Me</Link>, then tap Delete account.</p>
      <p><strong>Without the app:</strong> email{' '}
        <a className="underline" href={`mailto:${SUPPORT_EMAIL}?subject=Delete my Pull Up account`}>{SUPPORT_EMAIL}</a>{' '}
        and include the phone number on your account.</p>
      <p className="text-muted">Deletion removes your profile, birth date and the plans you host. Messages you sent in other plans stay without your name. Reports may be kept for safety.</p>
    </main>
  )
}
