import Link from 'next/link'

// Draft starter text. Have it checked before you launch.
export default function TermsPage() {
  return (
    <main className="space-y-4 py-6">
      <Link href="/login" className="text-muted">← Back</Link>
      <h1 className="font-display text-3xl font-bold">Terms (draft)</h1>
      <ul className="list-disc space-y-2 pl-5">
        <li>You must be 18 or older.</li>
        <li>Use your own photo and be honest about your plans.</li>
        <li>No harassment, hate, illegal activity or selling.</li>
        <li>Hosts may remove people from their plans.</li>
        <li>We may remove plans or accounts that break these rules.</li>
      </ul>
    </main>
  )
}
