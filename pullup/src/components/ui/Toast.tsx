export default function Toast({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="my-3 rounded-2xl border border-coral/40 bg-coral/10 p-3 text-sm">
      {message}
    </p>
  )
}
