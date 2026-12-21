import { useState, type ReactNode } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Sheet } from '../../ui/Sheet'
import { Button } from '../../ui/Button'
import { applyFilters, NO_FILTERS, priceOf, type Filters } from './filters'
import { SORTS, type Sort } from './FilterBar'

const digits = (s: string) => { const d = s.replace(/\D/g, '').slice(0, 7); return d ? Number(d) : undefined }

/** Filters: price range, category, brand (no distributor: the client sells as Sauda only). Changes are a draft until «Показать N товаров». */
export function FilterSheet({ base, value, sort: sort0, showCats, onApply, onClose }: {
  base: any[]; value: Filters; sort: Sort; showCats?: boolean; onApply: (f: Filters, s: Sort) => void; onClose: () => void
}) {
  const SM = useSM()
  const [f, setF] = useState<Filters>(value)
  const [sort, setSort] = useState<Sort>(sort0)
  const set = (patch: Partial<Filters>) => setF(x => ({ ...x, ...patch }))
  const toggle = (k: 'cats' | 'brands' | 'dists', id: string) =>
    set({ [k]: f[k].includes(id) ? f[k].filter(x => x !== id) : [...f[k], id] })

  const result = applyFilters(base, f)
  const prices = base.map(priceOf)
  const lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : 0

  /** options of one group, with how many products each would give given the other filters */
  const opts = (k: 'cats' | 'brands' | 'dists', key: (p: any) => string) => {
    const pool = applyFilters(base, f, k), n: Record<string, number> = {}
    base.forEach(p => { n[key(p)] ??= 0 })
    pool.forEach(p => { n[key(p)] = (n[key(p)] || 0) + 1 })
    return Object.entries(n)
  }
  const cats = opts('cats', p => p.cat)
  const brands = opts('brands', p => p.brand).sort((a, b) => SM.brand(a[0]).name.localeCompare(SM.brand(b[0]).name))

  const chip = (on: boolean, off: boolean) =>
    `flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-colors ${
      on ? 'bg-ink text-white' : off ? 'bg-canvas text-[#C2C4C9]' : 'bg-canvas text-ink hover:bg-line'}`
  const fmt = (n?: number) => (n == null ? '' : SM.num(n))

  const input = (v: number | undefined, ph: string, label: string, on: (n?: number) => void) => (
    <label className="flex h-12 flex-1 items-center gap-2 rounded-xl bg-canvas px-3 focus-within:ring-2 focus-within:ring-brand">
      <span className="text-[13px] text-muted">{label}</span>
      <input inputMode="numeric" value={fmt(v)} placeholder={ph} onChange={e => on(digits(e.target.value))}
        className="w-full min-w-0 bg-transparent text-[15px] font-medium outline-none placeholder:font-normal placeholder:text-[#B5B7BC]" />
      <span className="text-[15px] text-muted">₸</span>
    </label>
  )

  return (
    <Sheet title={L('Фильтры', 'Сүзгілер', 'Filters')} onClose={onClose}
      left={<button type="button" onClick={() => { setF(NO_FILTERS); setSort('pop') }} className="text-[15px] font-medium text-brand disabled:text-[#C2C4C9]"
        disabled={sort === 'pop' && (f.min == null && f.max == null && !f.cats.length && !f.brands.length && !f.dists.length)}>
        {L('Сбросить', 'Тазалау', 'Reset')}</button>}
      footer={<Button onClick={() => onApply(f, sort)} disabled={!result.length}>
        {result.length
          ? L(`Показать ${result.length} ${plural(result.length)}`, `${result.length} тауарды көрсету`, `Show ${result.length} item${result.length === 1 ? '' : 's'}`)
          : L('Ничего не найдено', 'Ештеңе табылмады', 'Nothing found')}
      </Button>}>

      <Section title={L('Сортировка', 'Сұрыптау', 'Sort by')}>
        <div className="-mx-1">
          {SORTS().map(([k, t]) => (
            <button key={k} type="button" onClick={() => setSort(k)} className="flex h-11 w-full items-center justify-between rounded-xl px-1 text-left text-[15px] hover:bg-canvas">
              {t}
              <span className={`grid size-[22px] place-items-center rounded-full border-2 ${sort === k ? 'border-brand' : 'border-[#D0D2D6]'}`}>
                {sort === k && <span className="size-2.5 rounded-full bg-brand" />}
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title={L('Цена за упаковку', 'Қаптама бағасы', 'Price per pack')}>
        <div className="flex gap-2">
          {input(f.min, SM.num(lo), L('от', 'бастап', 'from'), n => set({ min: n }))}
          {input(f.max, SM.num(hi), L('до', 'дейін', 'to'), n => set({ max: n }))}
        </div>
      </Section>

      {showCats && (
        <Section title={L('Категория', 'Санат', 'Category')}>
          <div className="flex flex-wrap gap-2">
            {cats.map(([id, n]) => {
              const on = f.cats.includes(id)
              return <button key={id} type="button" disabled={!on && !n} className={chip(on, !n)} onClick={() => toggle('cats', id)}>
                {SM.tx(SM.cat(id))}<span className={on ? 'text-white/60' : 'text-muted'}>{n}</span></button>
            })}
          </div>
        </Section>
      )}

      <Section title={L('Бренд', 'Бренд', 'Brand')}>
        <div className="flex flex-wrap gap-2">
          {brands.map(([id, n]) => {
            const on = f.brands.includes(id)
            return <button key={id} type="button" disabled={!on && !n} className={chip(on, !n)} onClick={() => toggle('brands', id)}>
              {SM.brand(id).name}<span className={on ? 'text-white/60' : 'text-muted'}>{n}</span></button>
          })}
        </div>
      </Section>

    </Sheet>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="pt-4"><h4 className="pb-2.5 text-[15px] font-semibold">{title}</h4>{children}</section>
}

/** Russian plural of «товар» (KK/EN handled inline) */
export function plural(n: number) {
  if (L('ru', 'kk', 'en') === 'kk') return 'тауар'
  if (L('ru', 'kk', 'en') === 'en') return n === 1 ? 'item' : 'items'
  const a = n % 10, b = n % 100
  return a === 1 && b !== 11 ? 'товар' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'товара' : 'товаров'
}
