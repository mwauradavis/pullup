import { SUPPORT_EMAIL } from '@/lib/contact'

export default function ChildSafetyPage() {
  return (
    <main className="space-y-4 py-6">
      <h1 className="font-display text-3xl font-bold">Pull Up child safety standards</h1>
      <p>Pull Up is for adults aged 18 and over. We do not allow child sexual abuse or exploitation (CSAE), including any sexual content involving a child, grooming, or trying to meet a child.</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>Report a plan or a member from inside the app.</li>
        <li>We remove violating content and accounts once we know of them.</li>
        <li>We report child sexual abuse material to the relevant authorities and follow applicable child safety laws.</li>
      </ul>
      <p>Child safety contact:{' '}<a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </main>
  )
}
