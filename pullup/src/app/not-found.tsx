import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="py-20 text-center">
      <h1 className="font-display text-3xl font-bold">Nothing here</h1>
      <Link href="/" className="text-lime underline">Back to the lobby</Link>
    </main>
  )
}
