import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import type { T3 } from '../../../sm/catalog'
import { Icon } from '../../../ui/Icon'
import { NumInput } from '../../../ui/NumInput'
import { toast } from '../../../ui/Toast'
import { canEdit } from '../access'
import { decimal, toNum } from '../catalog/cardForm'
import { Problem } from '../catalog/SkuFields'
import { LangTabs, type Lang } from '../catalog/Specs'
import { Btn, Card, PageHead, ReadOnly } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { Tabs } from '../ui/Tabs'
import { TextField } from '../ui/TextField'

export type Level = { id: string; n: T3; from: number; earn: number; mk: number; more: T3[]; ic: string; c1: string; c2: string }

export function LoyaltyTabs({ value }: { value: '' | 'missions' | 'history' }) {
  const nav = useNavigate()
  return <Tabs value={value} onPick={id => nav(`/admin/loyalty${id && `/${id}`}`, { replace: true })} items={[
    { id: '', label: L('Уровни', 'Деңгейлер', 'Tiers') }, { id: 'missions', label: L('Задания', 'Тапсырмалар', 'Missions') }, { id: 'history', label: L('История кешбека', 'Кешбэк тарихы', 'Cashback history') }]} />
}

const txt = (n: number) => String(n).replace('.', ',')
/** One digit after the comma is enough here. */
const one = (s: string) => decimal(s).replace(/(,\d).*/, '$1')

/** /admin/loyalty — one form: the tiers and the rules of cashback and points. */
export function Levels() {
  const SM = useSM()
  const [lang, setLang] = useState<Lang>('ru'), [tried, setTried] = useState(false)
  const [f, setF] = useState(() => (SM.LEVELS as Level[]).map(lv => ({ ...lv, from: String(lv.from), earn: txt(lv.earn), mk: txt(lv.mk) }))), [cap, setCap] = useState(String(SM.CB.cap)), [per, setPer] = useState(String(SM.CB.per))
  type Row = (typeof f)[number]
  const put = (id: string, p: Partial<Row>) => setF(l => l.map(x => (x.id === id ? { ...x, ...p } : x)))
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')
  const err = f.map((x, i) => ({
    n: x.n.ru.trim() ? '' : need, more: x.more.every(m => m.ru.trim()) ? '' : L('Заполните или удалите пустую строку', 'Бос жолды толтырыңыз немесе жойыңыз', 'Fill in the empty line or delete it'),
    from: !i ? '' : !+x.from ? need : +x.from <= +f[i - 1].from ? L('Должно быть больше, чем у предыдущего уровня', 'Алдыңғы деңгейден көп болуы керек', 'Must be more than the previous tier') : '',
    earn: !toNum(x.earn) ? need : toNum(x.earn) > 50 ? L('Не больше 50 %', '50 %-дан аспасын', 'Up to 50%') : '', mk: toNum(x.mk) < 1 || toNum(x.mk) > 10 ? L('От 1 до 10', '1-ден 10-ға дейін', 'From 1 to 10') : '',
  }))
  const errCap = cap === '' ? need : +cap > 100 ? L('Не больше 100 %', '100 %-дан аспасын', 'Up to 100%') : '', errPer = +per ? '' : need
  const shops: number[] = SM.shops().filter((s: any) => !SM.isLead(s.id)).map((s: any) => SM.vol90(s.id))
  const count = (i: number) => shops.filter(v => v >= +f[i].from && (i === f.length - 1 || v < +f[i + 1].from)).length
  const save = () => {
    setTried(true)
    if (errCap || errPer || err.some(e => Object.values(e).some(Boolean))) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    SM.S.club = { ...SM.S.club, cap: +cap, per: +per, levels: f.map(x => ({ id: x.id, n: x.n, from: +x.from, earn: toNum(x.earn), mk: toNum(x.mk), more: x.more })) }
    SM.save(); setTried(false); savedToast()
  }
  const cell = 'h-10 w-full rounded-[10px] border border-line bg-white px-3 text-right text-[14px] font-medium tabular-nums outline-none placeholder:font-normal placeholder:text-[#C4C6CC] focus:border-brand'
  const bad = (e: string) => <Problem>{tried && e}</Problem>
  /** One setting for all tiers. */
  const row = (name: string, el: (x: Row, i: number, label: string) => ReactNode) => (
    <tr className="border-t border-line align-top"><th scope="row" className="py-3 pl-5 pr-3 text-left text-[14px] font-normal leading-10 text-muted">{name}</th>
      {f.map((x, i) => <td key={x.id} className="px-2 py-3 last:pr-5">{el(x, i, `${name}: ${x.n.ru}`)}</td>)}</tr>
  )
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin title={L('Уровни и кешбек', 'Деңгейлер мен кешбэк', 'Tiers and cashback')} actions={canEdit('loyalty') && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <LoyaltyTabs value="" />
      <ReadOnly on={!canEdit('loyalty')}>
      <section className="rounded-2xl bg-white">
        <table className="w-full table-fixed">
          <thead><tr>
            <th className="w-[22%] py-4 pl-5 pr-3 text-left font-normal"><span className="inline-flex"><LangTabs lang={lang} onPick={setLang} /></span></th>
            {f.map((x, i) => (
              <th key={x.id} scope="col" className="px-2 py-4 text-left last:pr-5"><span className="flex items-center gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full text-white" style={{ background: `linear-gradient(135deg, ${x.c1}, ${x.c2})` }}><Icon name={x.ic} size={17} /></span>
                <span className="min-w-0"><span className="block truncate text-[16px] font-bold tracking-[-0.2px]">{x.n[lang] || x.n.ru}</span><span className="block text-[13px] font-normal text-muted">{L('Клиентов', 'Клиент', 'Clients')}: {count(i)}</span></span>
              </span></th>
            ))}
          </tr></thead>
          <tbody>
            {row(L('Название', 'Атауы', 'Name'), (x, i, label) => <><input className={cell} aria-label={label} value={x.n[lang]} placeholder={lang === 'ru' ? '' : x.n.ru} onChange={e => put(x.id, { n: { ...x.n, [lang]: e.target.value } })} />{bad(err[i].n)}</>)}
            {row(L('Закупки за месяц от, ₸', 'Айлық сатып алу, ₸ бастап', 'Monthly purchases from, ₸'), (x, i, label) => (i ? <><NumInput className={cell} aria-label={label} value={x.from} onChange={v => put(x.id, { from: v })} />{bad(err[i].from)}</>
              : <span className="block px-3 text-right text-[14px] leading-10">{L('с первого заказа', 'алғашқы тапсырыстан', 'from the first order')}</span>))}
            {row(L('Кешбек с заказа, %', 'Тапсырыстан кешбэк, %', 'Cashback on an order, %'), (x, i, label) => <><input className={cell} inputMode="decimal" aria-label={label} value={x.earn} onChange={e => put(x.id, { earn: one(e.target.value) })} />{bad(err[i].earn)}</>)}
            {row(L('Баллы и награды, ×', 'Ұпай мен сыйақы, ×', 'Points and rewards, ×'), (x, i, label) => <><input className={cell} inputMode="decimal" aria-label={label} value={x.mk} onChange={e => put(x.id, { mk: one(e.target.value) })} />{bad(err[i].mk)}</>)}
            {row(L('Другие преимущества', 'Басқа артықшылықтар', 'Other benefits'), (x, i, label) => (
              <div className="flex flex-col gap-2">
                {x.more.map((m, k) => (
                  <span key={k} className="flex items-start rounded-[10px] border border-line focus-within:border-brand">
                    <textarea rows={1} value={m[lang]} placeholder={lang === 'ru' ? '' : m.ru} aria-label={`${label}, ${k + 1}`} onChange={e => put(x.id, { more: x.more.map((y, j) => (j === k ? { ...y, [lang]: e.target.value.replace(/\n/g, ' ') } : y)) })}
                      className="min-w-0 flex-1 resize-none bg-transparent py-2 pl-3 text-right text-[14px] font-medium leading-[22px] outline-none [field-sizing:content] placeholder:font-normal placeholder:text-[#C4C6CC]" />
                    <button type="button" onClick={() => put(x.id, { more: x.more.filter((_, j) => j !== k) })} aria-label={L('Удалить', 'Жою', 'Delete')} className="grid h-[38px] w-8 shrink-0 place-items-center text-muted hover:text-[#D92D20]"><Icon name="x" size={15} /></button>
                  </span>
                ))}
                {bad(err[i].more)}
                <button type="button" onClick={() => put(x.id, { more: [...x.more, { ru: '', kk: '', en: '' }] })} className="flex h-10 items-center justify-end gap-1.5 px-1 text-[14px] font-medium text-brand"><Icon name="plus" size={15} />{L('Добавить', 'Қосу', 'Add')}</button>
              </div>))}
          </tbody>
        </table>
        <p className="border-t border-line px-5 py-3.5 text-[13px] text-muted">{L('Уровень зависит от закупок за месяц: считаются доставленные заказы. Новый процент действует для новых заказов.', 'Деңгей айлық сатып алуға байланысты: жеткізілген тапсырыстар есептеледі. Жаңа пайыз жаңа тапсырыстарға қолданылады.', 'A tier depends on the month’s purchases: delivered orders count. A new percent applies to new orders.')}</p>
      </section>
      <Card title={L('Кешбек и баллы', 'Кешбэк пен ұпай', 'Cashback and points')}>
        <div className="grid grid-cols-2 gap-4 pt-1">
          <div><TextField numeric label={L('Кешбеком можно оплатить до, %', 'Кешбэкпен төлеуге болады, % дейін', 'Cashback can pay up to, %')} value={cap} onChange={setCap} />{bad(errCap)}
            <p className="mt-1.5 px-1 text-[13px] text-muted">{L('От суммы заказа или счёта, при оплате через Kaspi.', 'Тапсырыс не шот сомасынан, Kaspi арқылы төлегенде.', 'Of an order or an invoice paid via Kaspi.')}</p></div>
          <div><TextField numeric label={L('1 балл за каждые, ₸', 'Әр … ₸ үшін 1 ұпай', '1 point for every, ₸')} value={per} onChange={setPer} />{bad(errPer)}
            <p className="mt-1.5 px-1 text-[13px] text-muted">{L('За баллы клиент покупает билеты розыгрышей.', 'Клиент ұпайға ұтыс билеттерін алады.', 'Clients buy prize draw tickets with points.')}</p></div>
        </div>
      </Card>
      </ReadOnly>
    </div>
  )
}
