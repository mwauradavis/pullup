import Link from 'next/link'
import { SUPPORT_EMAIL } from '@/lib/contact'

export default function SafetyPage() {
  return (
    <main className="space-y-4 py-6">
      <Link href="/" className="text-muted">← Back</Link>
      <h1 className="font-display text-3xl font-bold">Stay safe</h1>
      {/* Kenya numbers: change them if you launch elsewhere */}
      <a href="tel:999" className="block rounded-2xl border border-coral bg-coral/10 p-4 text-center font-semibold text-coral">
        Emergency: call 999 or 112
      </a>
      <ul className="list-disc space-y-2 pl-5">
        <li>Meet in public places.</li>
        <li>Tell a friend where you are going and when you will be back.</li>
        <li>Arrange your own way there and home.</li>
        <li>Leave whenever you feel uncomfortable. You owe no explanation.</li>
        <li>Report and block anyone who makes you feel unsafe.</li>
      </ul>
      <p>Concerns or feedback: <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
      <Link href="/child-safety" className="underline">Child safety standards</Link>
    </main>
  )
}
