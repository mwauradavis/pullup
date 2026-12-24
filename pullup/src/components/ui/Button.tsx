import type { ButtonHTMLAttributes } from 'react'

const styles = {
  primary: 'bg-lime text-bg shadow-[0_0_24px_rgba(198,255,74,0.35)]',
  ghost: 'border border-line bg-surface text-ink',
  danger: 'border border-coral/50 text-coral',
}

export default function Button({ variant = 'primary', className = '', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return (
    <button
      {...props}
      className={`h-14 w-full rounded-2xl px-4 font-semibold transition active:scale-95 disabled:opacity-40 disabled:shadow-none ${styles[variant]} ${className}`}
    />
  )
}
