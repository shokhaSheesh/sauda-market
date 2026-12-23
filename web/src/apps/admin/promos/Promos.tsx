import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { promoFits, promoResult, type Promo } from '../../../sm/promos'
import { promoItems, promoTerms } from '../../../sm/promoText'
import { can } from '../access'
import { ExcelList, type Cols } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { factoriesOf, givenText, PROMO_STATE, sorted, stateOf, typeName, TYPES, whatText, whoText, type PromoState } from './promoData'

/** /admin/promos */
export function Promos() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), day = (k: string) => get(k).slice(0, 10)
  const found = sorted().filter(pr => (!get('type') || pr.type === get('type')) && (!get('producer') || factoriesOf(pr).includes(get('producer')))
    && (!get('agent') || (pr.who === 'agent' ? pr.to.includes(get('agent')) : SM.shops().some((s: any) => SM.ownerOf(s.id) === get('agent') && promoFits(pr, s.id))))
    && (!get('from') || (pr.from <= day('to') && pr.till >= day('from')))
    && (!q || [pr.n.ru, pr.n.kk, pr.n.en, whatText(pr, true), whoText(pr, true), ...promoItems(pr).flatMap(p => [SM.pname(p), p.barcode])].some(t => t.toLowerCase().includes(q))))
  const rows = found.filter(pr => !get('status') || stateOf(pr) === get('status')), n = (s: PromoState) => found.filter(pr => stateOf(pr) === s).length
  const columns: Column<Promo>[] = [
    { id: 'name', title: L('Акция', 'Акция', 'Promotion'), sort: pr => SM.tx(pr.n), cell: pr => <><Link to={`/admin/promos/${pr.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{SM.tx(pr.n)}</Link><span className="block text-[13px] text-muted">{typeName(pr.type)} · {promoTerms(pr)}</span></> },
    { id: 'what', title: L('Товары', 'Тауарлар', 'Products'), cell: pr => whatText(pr) },
    { id: 'who', title: L('Для кого', 'Кімге', 'For whom'), cell: pr => whoText(pr) },
    { id: 'from', title: L('Срок', 'Мерзімі', 'Dates'), sort: pr => pr.from, cell: pr => <span className="whitespace-nowrap">{SM.date(pr.from)} – {SM.date(pr.till)}</span> },
    { id: 'orders', title: L('Заказы', 'Тапсырыстар', 'Orders'), right: true, sort: pr => promoResult(pr).orders, cell: pr => promoResult(pr).orders || <span className="text-muted">0</span> },
    { id: 'given', title: L('Получили', 'Берілді', 'Given'), right: true, cell: pr => givenText(pr) || <span className="text-muted">—</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: stateOf, cell: pr => <span className={`whitespace-nowrap font-medium ${PROMO_STATE[stateOf(pr)].cls}`}>{PROMO_STATE[stateOf(pr)].t()}</span> },
  ]
  const cols: Cols<Promo> = [[L('Акция', 'Акция', 'Promotion'), pr => SM.tx(pr.n)], [L('Тип', 'Түрі', 'Type'), pr => typeName(pr.type)], [L('Условие', 'Шарты', 'Terms'), promoTerms], [L('Товары', 'Тауарлар', 'Products'), pr => whatText(pr, true)], [L('Производители', 'Өндірушілер', 'Producers'), pr => factoriesOf(pr).map(f => SM.nm(SM.fac(f).name)).join(', ')],
    [L('Для кого', 'Кімге', 'For whom'), pr => whoText(pr, true)], [L('Начало', 'Басталуы', 'Start'), pr => pr.from], [L('Конец', 'Аяқталуы', 'End'), pr => pr.till], [L('Заказы', 'Тапсырыстар', 'Orders'), pr => promoResult(pr).orders], [L('Клиенты', 'Клиенттер', 'Clients'), pr => promoResult(pr).shops], [L('Получили', 'Берілді', 'Given'), givenText], [L('Статус', 'Күйі', 'Status'), pr => PROMO_STATE[stateOf(pr)].t()]]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Акции', 'Акциялар', 'Promotions')} actions={<>
        <ExcelList name={L('Акции', 'Акциялар', 'Promotions')} rows={rows} columns={columns} cols={cols} />
        {can('promos', 'create') && <Btn look="primary" onClick={() => nav('/admin/promos/new')}>{L('Создать акцию', 'Акция жасау', 'New promotion')}</Btn>}
      </>} />
      <Tabs value={get('status')} onPick={status => set({ status })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...(Object.keys(PROMO_STATE) as PromoState[]).map(s => ({ id: s, label: PROMO_STATE[s].t(), n: n(s) }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Акция, товар, клиент', 'Акция, тауар, клиент', 'Promotion, product, client')} />
        <PeriodFilter ahead label={L('Срок', 'Мерзімі', 'Dates')} from={get('from')} to={get('to')} onChange={(from, to) => set({ from, to })} />
        <FilterSelect label={L('Тип', 'Түрі', 'Type')} value={get('type')} options={TYPES.map(t => [t, typeName(t)])} onPick={v => set({ type: v })} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={get('producer')} options={SM.D.factories.map((f: any) => [f.id, SM.nm(f.name)])} onPick={v => set({ producer: v })} />
        <FilterSelect label={L('Агент', 'Агент', 'Agent')} value={get('agent')} options={SM.agents().map((a: any) => [a.id, SM.nm(a.name)])} onPick={v => set({ agent: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'type', 'producer', 'agent']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={pr => pr.id} to={pr => `/admin/promos/${pr.id}`} empty={L('Акций не найдено', 'Акция табылмады', 'No promotions found')} />
    </div>
  )
}
