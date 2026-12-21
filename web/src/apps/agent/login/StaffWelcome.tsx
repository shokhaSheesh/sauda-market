import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { Lockup } from '../../../ui/Brand'
import { Button } from '../../../ui/Button'

/** Entry screen of the staff app: brand hero, one title + one line, phone sign-in. No sign-up: the office creates accounts. */
export function StaffWelcome({ onPhone, onSkip }: { onPhone: () => void; onSkip: () => void }) {
  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="relative flex h-[330px] shrink-0 items-center justify-center overflow-hidden bg-[linear-gradient(160deg,#0C2C68_0%,#1546C7_100%)] pb-10">
        {/* faint route line behind the logo */}
        <svg className="absolute inset-0 size-full opacity-25" viewBox="0 0 390 330" fill="none" aria-hidden="true">
          <path d="M-10 260C60 230 70 150 140 150S230 230 290 190 330 80 400 70" stroke="#fff" strokeWidth="3" strokeDasharray="6 9" strokeLinecap="round" />
          {[[140, 150], [290, 190]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#fff" />)}
        </svg>
        <Lockup h={58} className="relative drop-shadow-[0_6px_18px_rgba(0,0,0,.28)]" />
      </div>
      <div className="relative z-10 -mt-4 flex flex-1 flex-col rounded-t-2xl bg-white px-6 pb-5 pt-7 text-center">
        <h1 className="font-display text-[26px] font-bold leading-tight tracking-[-0.4px]">{L('Sauda для команды', 'Sauda командаға', 'Sauda for the team')}</h1>
        <p className="mx-auto mt-2 max-w-[290px] text-[15px] leading-snug text-muted">{L('Для агентов и доставщиков', 'Агенттер мен курьерлерге', 'For agents and couriers')}</p>
        <div className="mt-auto flex flex-col gap-2.5 pt-6">
          <Button onClick={onPhone}><Icon name="phone" size={19} />{L('Войти по номеру телефона', 'Телефон нөмірімен кіру', 'Sign in with phone number')}</Button>
          <button type="button" onClick={onSkip} className="mx-auto mt-1 text-sm font-semibold text-brand">{L('Пропустить демо-вход', 'Демо-кіруді өткізу', 'Skip demo sign-in')}</button>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{L('Аккаунт создаёт руководитель — регистрация не нужна', 'Аккаунтты басшы ашады — тіркелу қажет емес', 'Your manager creates the account — no sign-up needed')}</p>
        </div>
      </div>
    </div>
  )
}
