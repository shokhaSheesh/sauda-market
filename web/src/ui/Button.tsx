import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' }

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: Props) {
  const base = 'flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] text-base font-semibold transition-colors'
  const look = variant === 'primary'
    ? 'bg-brand text-white hover:bg-brand-600 disabled:bg-line disabled:text-[#A5A7AD] disabled:cursor-default'
    : 'border border-line bg-white text-ink hover:bg-canvas'
  return <button type={type} className={`${base} ${look} ${className}`} {...rest} />
}

export function BackButton({ onClick, light }: { onClick: () => void; light?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label="Back"
      className={`grid size-[38px] place-items-center rounded-full ${light ? 'bg-white/12 text-white' : 'text-ink hover:bg-canvas'}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
    </button>
  )
}
