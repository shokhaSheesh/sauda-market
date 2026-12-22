import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { ScreenHeader } from './ScreenHeader'
import { ownerOf } from '../agent/clientData'
import { cartSummary } from './order'

/** /shop/help: the shop's agent (call / WhatsApp) and short answers to common questions. */
export function Help({ onBack }: { onBack: () => void }) {
  const SM = useSM()
  const ag = SM.agent(ownerOf(SM.D.me.shop))
  const [open, setOpen] = useState<number | null>(null)
  const digits = String(ag.phone).replace(/\D/g, '')

  const faq: [string, string][] = [
    [L('Когда привезут заказ?', 'Тапсырыс қашан жеткізіледі?', 'When will my order arrive?'),
      L('Через 2–3 дня после оформления. Статус видно в «Заказах».', 'Рәсімдегеннен кейін 2–3 күнде. Мәртебесі «Тапсырыстарда».', 'In 2–3 days. Track it in Orders.')],
    [L('Какой минимальный заказ?', 'Ең аз тапсырыс қанша?', 'What is the minimum order?'),
      `${SM.money(cartSummary().min)}.`],
    [L('Как оплатить?', 'Қалай төлеуге болады?', 'How can I pay?'),
      L('Курьеру — наличными, картой или QR. Сейчас — через Kaspi. Позже — с отсрочкой.', 'Курьерге — қолма-қол, картамен не QR. Қазір — Kaspi арқылы. Кейін — кейінге қалдырып.', 'To the courier — cash, card or QR. Now — via Kaspi. Later — deferred.')],
    [L('Как работает кешбэк?', 'Кешбэк қалай жұмыс істейді?', 'How does cashback work?'),
      L('1–5% с каждого доставленного заказа, по уровню. Тратится при оплате через Kaspi — до 20% суммы.', 'Әр жеткізілген тапсырыстан деңгейге қарай 1–5%. Kaspi арқылы төлегенде жұмсалады — сомадан 20%-ға дейін.', '1–5% of every delivered order, by level. Spend it on Kaspi payments — up to 20%.')],
    [L('Привезли не тот товар', 'Басқа тауар әкелді', 'I got the wrong item'),
      L('Напишите агенту — заменим или вернём деньги.', 'Агентке жазыңыз — ауыстырамыз не ақшаны қайтарамыз.', 'Message your agent — we\'ll replace it or refund.')],
    [L('Как добавить сотрудника?', 'Қызметкерді қалай қосамын?', 'How do I add staff?'),
      L('Профиль → Сотрудники → «Добавить».', 'Профиль → Қызметкерлер → «Қосу».', 'Profile → Staff → Add.')],
  ]

  return (
    <div className="min-h-full bg-canvas pb-8">
      <ScreenHeader title={L('Помощь', 'Көмек', 'Help')} onBack={onBack} />

      {/* your agent */}
      <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-050 text-[16px] font-bold text-brand">
            {SM.nm(ag.name).split(' ').map((x: string) => x[0]).join('').slice(0, 2)}
          </span>
          <span className="min-w-0 flex-1">
            <small className="block text-[13px] text-muted">{L('Ваш агент', 'Сіздің агентіңіз', 'Your agent')}</small>
            <b className="block truncate text-[16px] font-semibold">{SM.nm(ag.name)}</b>
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a href={`tel:+${digits}`} className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-brand-050 text-[15px] font-semibold text-brand">
            <Icon name="phone" size={18} />{L('Позвонить', 'Қоңырау', 'Call')}
          </a>
          <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#E7F7EF] text-[15px] font-semibold text-[#128C4B]">
            <Icon name="whatsapp" size={18} />WhatsApp
          </a>
        </div>
      </div>

      {/* questions */}
      <h3 className="mx-4 mb-2 mt-6 text-[17px] font-semibold">{L('Частые вопросы', 'Жиі қойылатын сұрақтар', 'FAQ')}</h3>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {faq.map(([q, a], i) => {
          const on = open === i
          return (
            <div key={i} className={i ? 'border-t border-line' : ''}>
              <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
                <span className="flex-1 text-[15px] font-medium">{q}</span>
                <Icon name="chev-d" size={18} className={`shrink-0 text-muted transition-transform ${on ? 'rotate-180' : ''}`} />
              </button>
              {on && <p className="-mt-1 px-4 pb-4 text-[14px] leading-relaxed text-muted">{a}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
