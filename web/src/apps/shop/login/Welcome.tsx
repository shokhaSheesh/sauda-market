import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { Lockup } from '../../../ui/Brand'
import { Button } from '../../../ui/Button'

/** Redesign steps 1–2: photo hero with the logo, one title + one line, actions pinned to the bottom (Glovo / Wolt). */
export function Welcome({ onQr, onPhone, onSkip }: { onQr: () => void; onPhone: () => void; onSkip: () => void }) {
  const photo = SM.photo('shelf')
  return (
    <div className="flex min-h-full flex-col bg-white">
      <div className="relative flex h-[330px] shrink-0 items-center justify-center overflow-hidden bg-[#1546C7] pb-10">
        {photo && <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,27,66,.55)_0%,rgba(12,44,104,.86)_55%,#1546C7_100%)]" />
        <Lockup h={58} className="relative drop-shadow-[0_6px_18px_rgba(0,0,0,.28)]" />
      </div>
      <div className="relative z-10 -mt-4 flex flex-1 flex-col rounded-t-2xl bg-white px-6 pb-5 pt-7 text-center">
        <h1 className="font-display text-[26px] font-bold leading-tight tracking-[-0.4px]">{L('Добро пожаловать в Sauda', 'Sauda-ға қош келдіңіз', 'Welcome to Sauda')}</h1>
        <p className="mx-auto mt-2 max-w-[280px] text-[15px] leading-snug text-muted">{L('Товары производителей — напрямую в ваш магазин', 'Өндірушілер тауары — тікелей дүкеніңізге', 'Producers’ goods — straight to your shop')}</p>
        <div className="mt-auto flex flex-col gap-2.5 pt-6">
          <Button onClick={onQr}><Icon name="qr" size={19} />{L('Сканировать QR агента', 'Агент QR-ын сканерлеу', 'Scan the agent’s QR')}</Button>
          <Button variant="outline" onClick={onPhone}>{L('Войти по номеру телефона', 'Телефон нөмірімен кіру', 'Sign in with phone number')}</Button>
          <button onClick={onSkip} className="mx-auto mt-1 text-sm font-semibold text-brand">{L('Пропустить демо-вход', 'Демо-кіруді өткізу', 'Skip demo sign-in')}</button>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            {L('Продолжая, вы принимаете', 'Жалғастыра отырып, сіз', 'By continuing, you accept the')}{' '}
            <a className="text-ink underline underline-offset-2">{L('оферту', 'офертаны', 'offer')}</a>{' '}
            {L('и', 'және', 'and')}{' '}
            <a className="text-ink underline underline-offset-2">{L('политику конфиденциальности', 'құпиялылық саясатын', 'privacy policy')}</a>
            {L('', ' қабылдайсыз', '')}
          </p>
        </div>
      </div>
    </div>
  )
}
