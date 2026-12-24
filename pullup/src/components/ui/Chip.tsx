export default function Chip({ active, label, onClick }:
  { active: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`shrink-0 rounded-full border px-4 py-2 text-sm capitalize transition active:scale-95 ${
        active ? 'border-lime bg-lime text-bg font-semibold' : 'border-line bg-surface text-muted'}`}>
      {label}
    </button>
  )
}
