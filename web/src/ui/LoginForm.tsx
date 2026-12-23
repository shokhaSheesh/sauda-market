import { useState, type ReactNode } from 'react'
import { L } from '../sm/useSM'
import { accountOf, DEMO_PASS, isDemoPass, loginOf } from '../sm/accounts'
import { Button } from './Button'
import { Icon } from './Icon'

/** Login + password, the same in the panel and in the staff app. `onSubmit` says what is wrong, or '' when the person is in.
 *  `demo`: accounts to try, a click fills the fields. */
export function LoginForm({ onSubmit, demo, help, className = '' }: { onSubmit: (login: string, pass: string) => '' | 'wrong' | 'off'; demo: { id: string; text: string }[]; help: string; className?: string }) {
  const [login, setLogin] = useState(''), [pass, setPass] = useState(''), [show, setShow] = useState(false), [err, setErr] = useState<'' | 'wrong' | 'off'>('')
  const ready = !!login.trim() && !!pass
  return (
    <form className={`flex flex-col ${className}`} onSubmit={e => { e.preventDefault(); if (ready) setErr(onSubmit(login, pass)) }}>
      <div className="flex flex-col gap-2.5">
        <Field bad={!!err} label={L('Логин', 'Логин', 'Login')}>
          <input autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false} value={login} onChange={e => { setLogin(e.target.value); setErr('') }} className="w-full bg-transparent text-[17px] font-semibold caret-brand outline-none" />
        </Field>
        <Field bad={!!err} label={L('Пароль', 'Құпиясөз', 'Password')} after={
          <button type="button" aria-pressed={show} aria-label={show ? L('Скрыть пароль', 'Құпиясөзді жасыру', 'Hide password') : L('Показать пароль', 'Құпиясөзді көрсету', 'Show password')} onClick={() => setShow(!show)}
            className={`-mr-1.5 grid size-9 shrink-0 place-items-center rounded-full hover:bg-canvas ${show ? 'text-brand' : 'text-muted'}`}><Icon name="eye" size={19} /></button>}>
          <input type={show ? 'text' : 'password'} autoComplete="current-password" value={pass} onChange={e => { setPass(e.target.value); setErr('') }} className="w-full bg-transparent text-[17px] font-semibold caret-brand outline-none" />
        </Field>
      </div>
      {err && <p role="alert" className="mt-2.5 text-[14px] text-[#D92D20]">{err === 'off' ? L('Аккаунт отключён. Обратитесь к руководителю', 'Аккаунт өшірілген. Басшыға хабарласыңыз', 'The account is turned off. Contact your manager') : L('Неверный логин или пароль', 'Логин немесе құпиясөз қате', 'Wrong login or password')}</p>}
      <p className="mt-2.5 text-[13px] text-muted">{help}</p>
      <div className="mt-5 rounded-xl bg-canvas px-4 py-3 text-[13px]">
        <span className="text-muted">{L('Демо-аккаунты, пароль', 'Демо-аккаунттар, құпиясөз', 'Demo accounts, password')} <b className="font-semibold text-ink">{DEMO_PASS}</b></span>
        <div className="mt-1.5 flex flex-col">
          {demo.map(d => (
            <button key={d.id} type="button" onClick={() => { setLogin(loginOf(d.id)); setPass(isDemoPass(d.id) ? accountOf(d.id).pass : ''); setErr('') }} className="flex justify-between gap-3 py-1 text-left hover:text-brand">
              <b className="font-semibold">{loginOf(d.id)}</b><span className="text-muted">{d.text}</span>
            </button>))}
        </div>
      </div>
      <div className="mt-auto pt-5"><Button type="submit" disabled={!ready}>{L('Войти', 'Кіру', 'Sign in')}</Button></div>
    </form>
  )
}

function Field({ label, bad, after, children }: { label: string; bad: boolean; after?: ReactNode; children: ReactNode }) {
  return (
    <div className={`flex h-[58px] items-center rounded-xl border bg-white px-3.5 focus-within:border-brand ${bad ? 'border-[#D92D20]' : 'border-line'}`}>
      <label className="flex min-w-0 flex-1 flex-col gap-1"><small className="text-xs leading-none text-muted">{label}</small>{children}</label>{after}
    </div>
  )
}
