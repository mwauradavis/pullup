import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

const base = 'w-full rounded-2xl border border-line bg-surface p-4 text-ink placeholder:text-muted outline-none focus:border-violet'

export default function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={base} />
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${base} min-h-32`} />
}
