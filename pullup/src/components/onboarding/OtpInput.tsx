export default function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input value={value} inputMode="numeric" autoComplete="one-time-code" maxLength={6}
      aria-label="6 digit code" placeholder="••••••"
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
      className="w-full rounded-2xl border border-line bg-surface p-4 text-center font-display text-3xl tracking-[0.5em] outline-none focus:border-lime" />
  )
}
