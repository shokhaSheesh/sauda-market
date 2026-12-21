import { useState } from 'react'
import { L } from '../../../sm/useSM'
import { BackButton, Button } from '../../../ui/Button'
import { fmtPhone } from './PhoneNumber'

/** SMS code: typed from the real keyboard into 4 boxes; the CTA is pinned to the bottom. Any 4 digits work in the demo. */
export function SmsCode({ phone, onBack, onDone, cta }: { phone: string; onBack: () => void; onDone: () => void; cta?: string }) {
  const [code, setCode] = useState('')
  const ready = code.length === 4
  return (
    <form className="flex min-h-full flex-col bg-white px-5 pb-8 pt-[58px]" onSubmit={e => { e.preventDefault(); if (ready) onDone() }}>
      <div className="-ml-2"><BackButton onClick={onBack} /></div>
      <h1 className="mt-3.5 font-display text-[28px] font-bold leading-tight tracking-[-0.5px]">{L('Введите код из SMS', 'SMS кодын енгізіңіз', 'Enter the SMS code')}</h1>
      <p className="mt-2 text-[15px] text-muted">{L('Отправили на', 'Жіберілді:', 'Sent to')} +7 {fmtPhone(phone.length === 10 ? phone : '7012345678')}</p>
      <label className="relative my-6 flex justify-center gap-2.5">
        <input autoFocus inputMode="numeric" autoComplete="one-time-code" aria-label={L('Код из SMS', 'SMS коды', 'SMS code')}
          value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
          className="peer absolute inset-0 opacity-0" />
        {[0, 1, 2, 3].map(i => {
          const active = i === Math.min(code.length, 3)
          return (
            <span key={i} className={`grid h-[60px] w-[52px] place-items-center rounded-xl border text-2xl font-bold ${active ? 'peer-focus:border-[1.5px] peer-focus:border-brand' : ''} ${code[i] ? 'border-ink/20' : 'border-line'}`}>
              {code[i] ?? ''}
            </span>
          )
        })}
      </label>
      <p className="text-center text-sm text-muted">{L('Отправить повторно через 0:42', 'Қайта жіберу 0:42 кейін', 'Resend in 0:42')}</p>
      <Button type="submit" className="mt-auto" disabled={!ready}>{cta ?? L('Войти', 'Кіру', 'Sign in')}</Button>
    </form>
  )
}
