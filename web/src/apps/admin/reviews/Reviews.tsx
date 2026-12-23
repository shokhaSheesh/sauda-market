import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { Stars } from '../../shop/ProductReviews'
import { allReviews, type Review, type ReviewState } from '../../shop/reviewData'
import { canEdit, meId, who } from '../access'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'

const REVIEW: Record<ReviewState, { t: () => string; cls: string }> = {
  wait: { t: () => L('На проверке', 'Тексерілуде', 'To check'), cls: 'text-[#A35A00]' },
  on: { t: () => L('Опубликован', 'Жарияланды', 'Published'), cls: 'text-[#16803C]' },
  off: { t: () => L('Скрыт', 'Жасырылды', 'Hidden'), cls: 'text-muted' },
}

/** /admin/reviews — product reviews from the client app. A new one is seen by other clients only after «Опубликовать». */
export function Reviews() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), day = (k: string) => get(k).slice(0, 10), stars = L('звёзд', 'жұлдыз', 'stars')
  const found = allReviews().filter(r => { const p = SM.prod(r.pid); return (!q || [SM.pname(p), p.barcode, r.shop, r.order, r.text].some(t => t.toLowerCase().includes(q))) && (!get('rating') || r.rating === +get('rating')) && (!get('cat') || p.cat === get('cat')) && (!get('from') || (r.date >= day('from') && r.date <= day('to'))) })
    .sort((a, b) => +(b.st === 'wait') - +(a.st === 'wait'))
  const rows = found.filter(r => !get('status') || r.st === get('status'))
  const decide = (r: Review, st: 'on' | 'off') => {
    SM.S.revMod[r.id] = { st, date: SM.TODAY, tm: SM.now(), by: meId() }
    if (r.mine && st === 'on') SM.notify('shop', { ic: 'star', go: [`product/${r.pid}`], t: SM.TL(() => L('Ваш отзыв опубликован', 'Пікіріңіз жарияланды', 'Your review is published')), d: SM.TL(() => SM.pname(r.pid)) })
    SM.save()
    toast(st === 'on' ? L('Отзыв опубликован', 'Пікір жарияланды', 'Review published') : L('Отзыв скрыт', 'Пікір жасырылды', 'Review hidden'))
  }
  const columns: Column<Review>[] = [
    { id: 'p', title: L('Товар', 'Тауар', 'Product'), sort: r => SM.pname(r.pid), cell: r => { const p = SM.prod(r.pid); return <span className="flex w-[250px] gap-3"><ProductThumb p={p} /><span className="min-w-0"><Link to={`/admin/products/${p.id}`} className="block font-semibold hover:text-brand">{SM.pname(p)}</Link><span className="text-[13px] text-muted">{p.barcode}</span></span></span> } },
    { id: 'rating', title: L('Отзыв', 'Пікір', 'Review'), sort: r => r.rating, cell: r => <span className="block min-w-[260px]"><Stars value={r.rating} />{r.text && <span className="block pt-1">{r.text}</span>}{r.tags.length > 0 && <span className="block pt-0.5 text-[13px] text-muted">{r.tags.join(' · ')}</span>}</span> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: r => r.shop, cell: r => <><Link to={`/admin/clients/${r.sid}`} className="hover:text-brand">{r.shop}</Link>{r.order && <span className="block text-[13px] text-muted">{SM.order(r.order) ? <Link to={`/admin/orders/${r.order}`} className="hover:text-brand">{r.order}</Link> : r.order}</span>}</> },
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: r => r.date, cell: r => <span className="whitespace-nowrap">{SM.date(r.date)}</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: r => r.st, cell: r => { const m = SM.S.revMod[r.id]; return <span className={`whitespace-nowrap font-medium ${REVIEW[r.st].cls}`}>{REVIEW[r.st].t()}{m && <span className="block text-[13px] font-normal text-muted">{who(m.by)}</span>}</span> } },
    ...(canEdit('reviews') ? [{ id: 'do', title: '', right: true, cell: (r: Review) => <span className="inline-flex gap-2">{r.st !== 'on' && <Btn look={r.st === 'wait' ? 'primary' : 'plain'} onClick={() => decide(r, 'on')}>{L('Опубликовать', 'Жариялау', 'Publish')}</Btn>}{r.st !== 'off' && <Btn onClick={() => decide(r, 'off')}>{L('Скрыть', 'Жасыру', 'Hide')}</Btn>}</span> }] : []),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Отзывы', 'Пікірлер', 'Reviews')} actions={<ExcelList name={L('Отзывы', 'Пікірлер', 'Reviews')} rows={rows} columns={columns} cols={[
        [L('Товар', 'Тауар', 'Product'), r => SM.pname(r.pid)], [L('Штрихкод', 'Штрихкод', 'Barcode'), r => SM.prod(r.pid).barcode], [L('Оценка', 'Баға', 'Rating'), r => r.rating], [L('Отзыв', 'Пікір', 'Review'), r => r.text], [L('Отметки', 'Белгілер', 'Tags'), r => r.tags.join(', ')],
        [L('Клиент', 'Клиент', 'Client'), r => r.shop], [L('Заказ', 'Тапсырыс', 'Order'), r => r.order], [L('Дата', 'Күні', 'Date'), r => r.date], [L('Статус', 'Күйі', 'Status'), r => REVIEW[r.st].t()]]} />} />
      <Tabs value={get('status')} onPick={status => set({ status })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...(Object.keys(REVIEW) as ReviewState[]).map(s => ({ id: s, label: REVIEW[s].t(), n: found.filter(r => r.st === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Товар, штрихкод, клиент', 'Тауар, штрихкод, клиент', 'Product, barcode, client')} />
        <PeriodFilter label={L('Дата', 'Күні', 'Date')} from={get('from')} to={get('to')} onChange={(from, to) => set({ from, to })} />
        <FilterSelect label={L('Оценка', 'Баға', 'Rating')} value={get('rating')} options={[5, 4, 3, 2, 1].map((n): [string, string] => [String(n), `${n} ${stars}`.replace(/^([234]) звёзд/, '$1 звезды').replace('1 звёзд', '1 звезда').replace('1 stars', '1 star')])} onPick={v => set({ rating: v })} />
        <FilterSelect label={L('Категория', 'Санат', 'Category')} value={get('cat')} options={SM.D.cats.map((c: any): [string, string] => [c.id, SM.tx(c)])} onPick={v => set({ cat: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'rating', 'cat']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.id} empty={L('Отзывов не найдено', 'Пікір табылмады', 'No reviews found')} />
    </div>
  )
}
