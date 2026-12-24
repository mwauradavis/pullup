import type { ReactNode } from 'react'

export default function Sheet({ open, onClose, title, children }:
  { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={onClose}>
      <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="sheet mx-auto w-full max-w-md space-y-3 rounded-t-3xl border border-line bg-card p-5">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  )
}
