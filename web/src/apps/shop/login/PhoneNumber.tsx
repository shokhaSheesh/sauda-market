import type { ReactNode } from 'react'
import { L } from '../../../sm/useSM'
import { BackButton, Button } from '../../../ui/Button'

/** «7012345678» → «701 234 56 78» */
export const fmtPhone = (d: string) => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).join(' ')

type Props = { value: string; onChange: (v: string) => void; onBack: () => void; onNext: () => void; title?: string; hint?: ReactNode }

/** Redesign step 3: country code + number field (typed from the real keyboard), Continue pinned to the bottom. */
export function PhoneNumber({ value, onChange, onBack, onNext, title, hint }: Props) {
  const ready = value.length === 10
  return (
    <form className="flex min-h-full flex-col bg-white px-5 pb-8 pt-[58px]"
      onSubmit={e => { e.preventDefault(); if (ready) onNext() }}>
      <div className="-ml-2"><BackButton onClick={onBack} /></div>
      <h1 className="mt-3.5 font-display text-[28px] font-bold leading-tight tracking-[-0.5px]">{title ?? L('Номер телефона', 'Телефон нөмірі', 'Phone number')}</h1>
      <p className="mb-5 mt-2 text-[15px] text-muted">{L('Отправим код подтверждения по SMS', 'Растау кодын SMS арқылы жібереміз', 'We’ll text you a verification code')}</p>
      <div className="flex gap-2.5">
        <div className="flex h-[58px] flex-col justify-center gap-0.5 rounded-xl border border-line px-3.5">
          <small className="text-xs leading-none text-muted">{L('Страна', 'Ел', 'Country')}</small>
          <b className="text-[17px] font-semibold">🇰🇿 +7</b>
        </div>
        <label className="flex h-[58px] min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-xl border border-line px-3.5 focus-within:border-[1.5px] focus-within:border-brand">
          <small className="text-xs leading-none text-muted">{L('Номер телефона', 'Телефон нөмірі', 'Phone number')}</small>
          <input autoFocus type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="700 000 00 00"
            value={fmtPhone(value)} onChange={e => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
            className="w-full bg-transparent text-[17px] font-semibold tracking-[.2px] caret-brand outline-none placeholder:font-medium placeholder:text-[#C4C6CC]" />
        </label>
      </div>
      {hint}
      <Button type="submit" className="mt-auto" disabled={!ready}>{L('Продолжить', 'Жалғастыру', 'Continue')}</Button>
    </form>
  )
}
