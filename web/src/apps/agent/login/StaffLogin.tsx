import { L } from '../../../sm/useSM'
import { BackButton } from '../../../ui/Button'
import { LoginForm } from '../../../ui/LoginForm'
import { demoAccounts } from '../role'

/** /agent/login — login and password given by the manager. */
export function StaffLogin({ onBack, onSubmit }: { onBack: () => void; onSubmit: (login: string, pass: string) => '' | 'wrong' | 'off' }) {
  return (
    <div className="flex min-h-full flex-col bg-white px-5 pb-8 pt-[58px]">
      <div className="-ml-2"><BackButton onClick={onBack} /></div>
      <h1 className="mb-5 mt-3.5 font-display text-[28px] font-bold leading-tight tracking-[-0.5px]">{L('Вход', 'Кіру', 'Sign in')}</h1>
      <LoginForm className="flex-1" onSubmit={onSubmit} demo={demoAccounts()} help={L('Забыли пароль? Руководитель выдаст новый', 'Құпиясөзді ұмыттыңыз ба? Басшы жаңасын береді', 'Forgot the password? Your manager will give you a new one')} />
    </div>
  )
}
