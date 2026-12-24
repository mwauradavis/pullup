import Chip from '@/components/ui/Chip'

export default function FilterChips({ options, value, onChange }:
  { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {options.map((o) => (
        <Chip key={o} label={o.replace('_', ' ')} active={value === o} onClick={() => onChange(o)} />
      ))}
    </div>
  )
}
