import { useEffect, useRef, useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import { ProductImg } from '../../ui/ProductImg'
import { promosFor } from '../../sm/promos'
import { ProductCard } from './ProductCard'
import { allProducts, catProduct, liveCats } from './catalogData'
import { clearViewed, viewedIds } from './viewed'
import { curPoint, setPoint } from './storePoint'
import { PointSheet } from './StorePoints'
import { unreadCount } from './notifData'
import { Avatar } from './Account'

export type Open = (screen: string, param?: string) => void
type Props = { onOpen: Open }

const FREQ = ['p01', 'p06', 'p09', 'p13', 'p18', 'p02']

/** Home: shop + address, search with barcode, debt status (top, only when there is a debt), banners,
 *  categories, «Часто заказываете», «Вы смотрели», then an endless 2-column grid of all products.
 *  Sauda Club lives in the profile (avatar). */
export function Home({ onOpen }: Props) {
  const SM = useSM()
  const sh = SM.shop('s1')
  const pt = curPoint()
  const unread = unreadCount()
  const [pickPoint, setPickPoint] = useState(false)
  const debts = SM.debtsOf('s1').filter((d: any) => SM.debtLeft(d) > 0)
  const debtTotal = debts.reduce((s: number, d: any) => s + SM.debtLeft(d), 0)
  const daysTo = (d: any) => SM.daysBetween(SM.TODAY, d.due)
  const overdue = debts.filter((d: any) => daysTo(d) < 0)
  const soon = debts.filter((d: any) => daysTo(d) >= 0 && daysTo(d) <= 3)
  const nextDue = debts.map((d: any) => d.due).sort()[0]
  const [askClear, setAskClear] = useState(false)
  const viewed = viewedIds().map(id => SM.prod(id)).filter((p: any) => p && SM.inStock(p))

  return (
    <div className="bg-white pb-4 pt-[54px]">
      {/* shop + address + notifications */}
      <div className="flex items-center gap-3 px-4 pt-2">
        <button onClick={() => onOpen('profile')} aria-label={L('Профиль', 'Профиль', 'Profile')}
          className="shrink-0">
          <Avatar size={40} text={14} />
        </button>
        <button onClick={() => setPickPoint(true)} className="min-w-0 flex-1 text-left">
          <b className="block truncate text-[17px] font-semibold">{SM.nm(sh.name)}</b>
          <span className="flex items-center gap-1 text-[13px] text-muted">
            <span className="truncate">{SM.nm(pt.addr)}, {SM.nm(sh.city)}</span><Icon name="chev-d" size={13} />
          </span>
        </button>
        <button onClick={() => onOpen('notif')} aria-label={L('Уведомления', 'Хабарламалар', 'Notifications')} className="relative grid size-10 place-items-center rounded-full hover:bg-canvas">
          <Icon name="bell" size={22} />
          {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-[#FF3B30] ring-2 ring-white" />}
        </button>
      </div>

      {/* search with barcode */}
      <div className="px-4 pt-3">
        <div className="flex h-11 items-center gap-2 rounded-xl bg-canvas pl-3 pr-1 text-muted">
          <button onClick={() => onOpen('search')} className="flex flex-1 items-center gap-2 text-left text-[15px]">
            <Icon name="search" size={18} />{L('Поиск товаров', 'Тауарларды іздеу', 'Search products')}
          </button>
          <button onClick={() => onOpen('scan')} aria-label={L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')} className="grid size-9 place-items-center rounded-lg text-ink hover:bg-white">
            <Icon name="barcode" size={20} />
          </button>
        </div>
      </div>

      {/* debt status: ONE summary card however many invoices there are (details live in /shop/debts) */}
      {debts.length > 0 && <DebtCard debts={debts} total={debtTotal} overdue={overdue} soon={soon} nextDue={nextDue} onOpen={() => onOpen('debts')} />}

      <Banners onOpen={onOpen} />

      {/* categories */}
      <Section title={L('Категории', 'Санаттар', 'Categories')} action={L('Все', 'Барлығы', 'All')} onAction={() => onOpen('catalog')} />
      <div className="flex gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {liveCats().map((c: any) => {
          const p = catProduct(c.id)
          return (
            <button key={c.id} onClick={() => onOpen('category', c.id)} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
              <span className="grid size-[72px] place-items-center overflow-hidden rounded-2xl border border-line bg-white p-2">{c.photo ? <img src={SM.photo(c.photo) ?? ''} alt="" className="size-full object-contain" /> : p ? <ProductImg p={p} /> : <Icon name={c.ic} size={26} />}</span>
              <span className="line-clamp-2 text-center text-xs leading-tight">{SM.tx(c)}</span>
            </button>
          )
        })}
      </div>

      {/* you often order */}
      <Section title={L('Часто заказываете', 'Жиі тапсырыс бересіз', 'You often order')} action={L('Все', 'Барлығы', 'All')} onAction={() => onOpen('catalog')} />
      <div className="-my-1 flex gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
        {FREQ.map(id => SM.prod(id)).filter((p: any) => p && SM.inStock(p)).map((p: any) =>
          <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} className="w-[152px] shrink-0" />)}
      </div>

      {/* recently viewed */}
      {viewed.length > 0 && <>
        <Section title={L('Вы смотрели', 'Сіз қарадыңыз', 'Recently viewed')} action={L('Очистить', 'Тазалау', 'Clear')} onAction={() => setAskClear(true)} />
        <div className="-my-1 flex gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
          {viewed.map((p: any) => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} className="w-[152px] shrink-0" />)}
        </div>
      </>}

      <AllProducts onOpen={onOpen} />

      {pickPoint && <PointSheet value={pt.id} onPick={id => setPoint(id)} onClose={() => setPickPoint(false)} onAdd={() => onOpen('point/new')} />}
      {askClear && (
        <Sheet title={L('Очистить историю?', 'Тарихты тазалау керек пе?', 'Clear history?')} onClose={() => setAskClear(false)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setAskClear(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30] hover:!bg-[#E0352B]" onClick={() => { clearViewed(); setAskClear(false) }}>{L('Очистить', 'Тазалау', 'Clear')}</Button>
          </div>}>
          <p className="pb-2 text-center text-[14px] leading-5 text-muted">{L('Список «Вы смотрели» станет пустым. Сами товары и корзина не изменятся.', '«Сіз қарадыңыз» тізімі тазаланады. Тауарлар мен себет өзгермейді.', 'The “Recently viewed” list will be emptied. Products and your cart stay as they are.')}</p>
        </Sheet>
      )}
    </div>
  )
}

function Section({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex items-baseline justify-between px-4 pb-3 pt-6">
      <h3 className="text-[20px] font-bold tracking-[-0.3px]">{title}</h3>
      {action && <button type="button" onClick={onAction} className="text-sm font-semibold text-brand">{action}</button>}
    </div>
  )
}

/** Art for each banner: brand gradient + product cut-outs (like Kaspi / Magnum promo banners).
 *  `photo` = full-bleed background photo instead of a gradient. Items: [src, right px, bottom px, height px, z]. */
type Art = { bg: string; photo?: string; items: [string, number, number, number, number?][] }
const ART: Record<string, Art> = {
  bn_cola:   { bg: 'linear-gradient(120deg,#F5333D 0%,#C3141D 60%,#8E0A12 100%)',
               items: [['/products/p03.png', 74, -6, 118], ['/products/p02.png', 14, -14, 168, 2], ['/products/p01.png', -6, -10, 120, 3]] },
  bn_rakhat: { bg: 'linear-gradient(120deg,#8A5A2B 0%,#5B3518 55%,#2E1A0B 100%)',
               items: [['/products/p14.png', 70, -8, 104], ['/products/p15.png', -4, -10, 150, 2]] },
  bn_hajj:   { bg: '#0B5C4A', photo: '/banners/mecca.jpg', items: [['/products/p06.png', 12, -10, 140, 2]] },
  rf_iphone: { bg: 'radial-gradient(120% 140% at 85% 30%,#3A5BD9 0%,#14235E 55%,#0A1230 100%)',
               items: [['/banners/iphone.png', 8, -18, 176, 2]] },
}

/** Which promotion a banner opens. */
const AD_PROMO: Record<string, string> = { ad1: 'pr1', ad3: 'pr4', ad6: 'pr2' }

/** One banner carousel: brand ads + the points raffle. Text on the left, product art on the right. */
function Banners({ onOpen }: Props) {
  const SM = useSM()
  const [i, setI] = useState(0)
  const live = promosFor()
  const ads = SM.D.ads.filter((a: any) => a.slot === 'home' && live.some(pr => pr.id === AD_PROMO[a.id])) // a banner goes away with its promotion
  const r = SM.D.raffles[0]
  const slides: { key: string; art?: Art; img: string | null; eyebrow: string; title: string; cta: string; go: string }[] = [
    ...ads.map((a: any) => ({ key: a.id, art: ART[a.img], img: SM.photo(a.img), eyebrow: SM.brand(a.brand).name, title: SM.tx(a.t),
      cta: L('Смотреть', 'Қарау', 'View'), go: `promos/${AD_PROMO[a.id]}` })),
    { key: 'raffle', art: ART.rf_iphone, img: SM.photo(r.img), eyebrow: L('Розыгрыш за баллы', 'Ұпайға ұтыс', 'Points prize draw'), title: SM.tx(r.t),
      cta: `${L('Итоги', 'Қорытынды', 'Draw')} ${SM.date(r.date)}`, go: 'loyalty' },
  ]
  return (
    <div className="pt-4">
      <div onScroll={e => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / el.clientWidth)) }}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
        {slides.map(s => (
          <div key={s.key} className="w-full shrink-0 snap-center px-4">
            <button type="button" onClick={() => onOpen(s.go)} style={{ background: s.art?.bg || '#1D5BE8' }}
              className="relative flex h-[156px] w-full flex-col items-start justify-between overflow-hidden rounded-[20px] p-4 text-left text-white">
              {s.art?.photo && <>
                <img src={s.art.photo} alt="" className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-r from-[#062F26]/95 via-[#062F26]/70 to-[#062F26]/10" />
              </>}
              {!s.art && s.img && <><img src={s.img} alt="" className="absolute inset-0 size-full object-cover" /><span className="absolute inset-0 bg-black/40" /></>}
              {/* soft light behind the products */}
              {s.art && !s.art.photo && <span className="absolute -right-10 top-1/2 size-[220px] -translate-y-1/2 rounded-full bg-white/15 blur-2xl" />}
              {s.art?.items.map(([src, right, bottom, h, z]) => (
                <img key={src} src={src} alt="" draggable={false} className="absolute w-auto drop-shadow-[0_10px_14px_rgba(0,0,0,.35)]"
                  style={{ right, bottom, height: h, zIndex: z || 1 }} />
              ))}
              <span className="relative z-10 max-w-[58%]">
                <small className="block text-[12px] font-semibold uppercase tracking-[0.6px] text-white/75">{s.eyebrow}</small>
                <b className="mt-1 block text-[19px] font-bold leading-[23px] tracking-[-0.2px]">{s.title}</b>
              </span>
              <span className="relative z-10 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink">{s.cta}</span>
            </button>
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex justify-center gap-1.5">
        {slides.map((s, k) => <i key={s.key} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-4 bg-ink' : 'w-1.5 bg-ink/20'}`} />)}
      </div>
    </div>
  )
}


const PAGE = 10

/** «Все товары»: endless 2-column grid. Loads the next page when the end comes into view. */
function AllProducts({ onOpen }: Props) {
  const [n, setN] = useState(PAGE)
  const end = useRef<HTMLDivElement>(null)
  const list = allProducts()
  const shown = list.slice(0, n)

  useEffect(() => {
    const el = end.current; if (!el || n >= list.length) return
    const root = el.closest('.overflow-y-auto')
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) setN(x => x + PAGE) }, { root, rootMargin: '400px' })
    io.observe(el); return () => io.disconnect()
  }, [n, list.length])   // re-observe after each page, so it keeps loading while the end stays visible

  return (
    <>
      <Section title={L('Все товары', 'Барлық тауарлар', 'All products')} action={L('Все', 'Барлығы', 'All')} onAction={() => onOpen('catalog')} />
      <div className="grid grid-cols-2 gap-3 px-4">
        {shown.map(p => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} />)}
      </div>
      <div ref={end} className="h-px" />
      {shown.length < list.length && <p className="px-4 pb-2 pt-6 text-center text-[13px] text-muted">{L('Загружаем ещё…', 'Тағы жүктелуде…', 'Loading more…')}</p>}
    </>
  )
}

/** Russian plural of «счёт» (KK/EN inline) */
const invoices = (n: number) => L(`${n} ${n % 10 === 1 && n % 100 !== 11 ? 'счёт' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'счёта' : 'счетов'}`, `${n} шот`, `${n} invoice${n === 1 ? '' : 's'}`)

/** Debt summary. Overdue → red, due within 3 days → amber, otherwise a quiet grey row.
 *  Always a single card: amount of the urgent part + how many invoices, the rest folded into «всего».
 *  Extra invoices show as a subtle paper stack behind the card. */
function DebtCard({ debts, total, overdue, soon, nextDue, onOpen }: {
  debts: any[]; total: number; overdue: any[]; soon: any[]; nextDue: string; onOpen: () => void
}) {
  const SM = useSM()
  const sum = (l: any[]) => l.reduce((s: number, d: any) => s + SM.debtLeft(d), 0)
  const tone = overdue.length ? 'red' : soon.length ? 'amber' : 'calm'

  if (tone === 'calm') return (
    <button type="button" onClick={onOpen} className="mx-4 mt-3 flex w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-canvas px-3.5 py-2.5 text-left text-[13px]">
      <Icon name="wallet" size={16} className="text-muted" />
      <span className="flex-1">{L('Долг', 'Қарыз', 'Debt')} <b className="font-semibold">{SM.money(total)}</b> <span className="text-muted">· {debts.length > 1 ? `${invoices(debts.length)} · ` : ''}{L('ближайший', 'жақыны', 'next')} {SM.date(nextDue)}</span></span>
      <Icon name="chev-r" size={16} className="text-muted" />
    </button>
  )

  const red = tone === 'red'
  const urgent = red ? overdue : soon
  const rest = total - sum(urgent)
  const c = red ? { bg: '#FFF1F0', layer: '#FFE1DE', dot: '#FF3B30', text: '#C4201A' } : { bg: '#FFF7E6', layer: '#FFEBC2', dot: '#FF9500', text: '#A35A00' }
  const title = red
    ? L('Просрочено', 'Мерзімі өтті', 'Overdue')
    : L('Скоро к оплате', 'Жақында төлеу', 'Due soon')
  const sub = red
    ? L(`${invoices(urgent.length)} · с ${SM.date(urgent.map(d => d.due).sort()[0])}`, `${invoices(urgent.length)} · ${SM.date(urgent.map(d => d.due).sort()[0])} бастап`, `${invoices(urgent.length)} · since ${SM.date(urgent.map(d => d.due).sort()[0])}`)
    : L(`${invoices(urgent.length)} · до ${SM.date(urgent.map(d => d.due).sort()[0])}`, `${invoices(urgent.length)} · ${SM.date(urgent.map(d => d.due).sort()[0])} дейін`, `${invoices(urgent.length)} · by ${SM.date(urgent.map(d => d.due).sort()[0])}`)
  const layers = Math.min(debts.length - 1, 2)

  return (
    <div className="relative mx-4 mt-3" style={{ paddingBottom: layers * 5 }}>
      {/* paper stack: one layer per extra invoice, max two */}
      {layers >= 2 && <span className="absolute inset-x-4 bottom-0 h-6 rounded-b-2xl" style={{ background: c.layer, opacity: .55 }} />}
      {layers >= 1 && <span className="absolute inset-x-2 h-6 rounded-b-2xl" style={{ background: c.layer, bottom: layers >= 2 ? 5 : 0 }} />}
      <button type="button" onClick={onOpen} className="relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left" style={{ background: c.bg }}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full text-white" style={{ background: c.dot }}><Icon name={red ? 'alert' : 'clock'} size={18} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium" style={{ color: c.text }}>{title} · {sub}</span>
          <b className="block text-[17px] font-bold tracking-[-0.2px] text-ink">{SM.money(sum(urgent))}</b>
          {rest > 0 && <span className="block text-[12px] text-ink/60">{L('Всего долг', 'Барлық қарыз', 'Total debt')} {SM.money(total)} · {invoices(debts.length)}</span>}
        </span>
        <span className="shrink-0 rounded-full px-3.5 py-2 text-[13px] font-semibold text-white" style={{ background: c.dot }}>{L('Оплатить', 'Төлеу', 'Pay')}</span>
      </button>
    </div>
  )
}
