import { useState, type ReactNode } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { promoResult, type Promo } from '../../../sm/promos'
import { promoItems, promoTerms } from '../../../sm/promoText'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { can } from '../access'
import { decimal, toNum } from '../catalog/cardForm'
import { NameFields, Problem } from '../catalog/SkuFields'
import { LangTabs, type Lang } from '../catalog/Specs'
import { DateField } from '../ui/DateField'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { PickList, type PickItem } from '../ui/PickList'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { SelectField } from '../ui/SelectField'
import { Switch } from '../ui/Switch'
import { TextField } from '../ui/TextField'
import { allPromos, blank, canDrop, dropPromo, factoriesOf, givenName, givenText, overlaps, PROMO_STATE, savePromo, stateOf, typeHint, typeName, TYPES, whatText, whoText } from './promoData'

/** /admin/promos/new and /admin/promos/:id */
export function PromoPage() {
  const { id } = useParams(), pr = allPromos().find(x => x.id === id)
  return id && !pr ? <Navigate to="/admin/promos" replace /> : <PromoForm key={id ?? 'new'} was={pr} />
}

const num = (s: number | undefined) => (s ? String(s).replace('.', ',') : '')
function PromoForm({ was }: { was?: Promo }) {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/promos'), edit = can('promos', was ? 'edit' : 'create')
  const [f, setF] = useState<Promo>(() => structuredClone(was ?? blank())), [pct, setPct] = useState(num(was?.pct)), [target, setTarget] = useState(num(was?.target)), [free, setFree] = useState(String(was?.free ?? 1))
  const [lang, setLang] = useState<Lang>('ru'), [tried, setTried] = useState(false), [ask, setAsk] = useState(false)
  const put = (p: Partial<Promo>) => setF(o => ({ ...o, ...p })), percent = f.type === 'discount' || f.type === 'bonus', gift = f.gift ?? { ru: '', kk: '', en: '' }
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in'), pick = L('Выберите хотя бы одно', 'Кемінде біреуін таңдаңыз', 'Choose at least one')
  const err = {
    n: f.n.ru.trim().length < 2 ? need : '', pct: percent && !toNum(pct) ? need : percent && toNum(pct) > 90 ? L('Не больше 90 %', '90 %-дан аспауы керек', 'Up to 90%') : '',
    target: !percent && !toNum(target) ? need : '', free: f.type === 'nplus1' && !toNum(free) ? need : '', gift: f.type === 'volume' && !gift.ru.trim() ? need : '', of: f.what !== 'all' && !f.of.length ? pick : '', to: f.who !== 'all' && !f.to.length ? pick : '',
    dates: !f.from || !f.till ? L('Укажите начало и конец', 'Басталуы мен аяқталуын көрсетіңіз', 'Set the start and the end') : f.till < f.from ? L('Конец раньше начала', 'Соңы басынан ерте', 'The end is before the start') : '',
  }
  const shown = (k: keyof typeof err) => tried && err[k]
  // only the fields of the chosen type are kept
  const rec: Promo = { id: f.id, type: f.type, n: f.n, d: f.d, what: f.what, of: f.what === 'all' ? [] : f.of, who: f.who, to: f.who === 'all' ? [] : f.to, from: f.from, till: f.till, off: f.off,
    ...(percent ? { pct: toNum(pct) } : { target: toNum(target) }), ...(f.type === 'nplus1' ? { free: toNum(free) } : {}), ...(f.type === 'volume' ? { unit: f.unit ?? 'pack', gift } : {}) }
  const goods = promoItems(rec), clash = err.dates || err.of || err.to ? [] : overlaps(rec)
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    const id = savePromo(rec)
    savedToast()
    if (!was) nav(`/admin/promos/${id}`, { replace: true })
  }
  const items: PickItem[] = f.what === 'cat' ? SM.D.cats.map((c: any) => ({ id: c.id, title: SM.tx(c) })) : f.what === 'brand' ? SM.D.brands.map((b: any) => ({ id: b.id, title: b.name, sub: SM.nm(SM.fac(b.dist).name) }))
    : SM.D.products.map((p: any) => ({ id: p.id, title: SM.pname(p), sub: p.barcode, img: <ProductThumb p={p} /> }))
  const people: PickItem[] = f.who === 'agent' ? SM.agents().filter((a: any) => !a.off || f.to.includes(a.id)).map((a: any) => ({ id: a.id, title: SM.nm(a.name), sub: a.phone }))
    : SM.shops().filter((s: any) => !SM.isLead(s.id) || f.to.includes(s.id)).map((s: any) => { const a = SM.ownerOf(s.id); return { id: s.id, title: SM.nm(s.name), sub: a ? SM.nm(SM.agent(a).name) : undefined } })
  const st = was && stateOf(was), res = was && promoResult(was)
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={was ? SM.tx(was.n) : L('Новая акция', 'Жаңа акция', 'New promotion')} aside={st && <span className={`whitespace-nowrap text-[15px] font-semibold ${PROMO_STATE[st].cls}`}>{PROMO_STATE[st].t()}</span>}
        actions={<>
          {was && can('promos', 'delete') && canDrop(was) && <Btn className="text-[#D92D20]" onClick={() => setAsk(true)}>{L('Удалить', 'Жою', 'Delete')}</Btn>}
          {edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        </>} />
      {!edit && was ? (
        <Card className="max-w-[640px]">
          <Info k={L('Тип', 'Түрі', 'Type')}>{typeName(was.type)}</Info><Info k={L('Условие', 'Шарты', 'Terms')}>{promoTerms(was)}</Info><Info k={L('Товары', 'Тауарлар', 'Products')}>{whatText(was, true)}</Info>
          <Info k={L('Для кого', 'Кімге', 'For whom')}>{whoText(was, true)}</Info><Info k={L('Срок', 'Мерзімі', 'Dates')}>{SM.date(was.from, true)} – {SM.date(was.till, true)}</Info><Info k={L('Описание', 'Сипаттама', 'Description')}>{SM.tx(was.d)}</Info>
        </Card>
      ) : (
        <div className="grid grid-cols-2 items-start gap-4">
          <div className="flex flex-col gap-4">
            <Card title={L('Что получает клиент', 'Клиент не алады', 'What the client gets')}>
              <RadioList label={L('Тип', 'Түрі', 'Type')} value={f.type} onPick={v => put({ type: v as Promo['type'] })} items={TYPES.map(t => ({ id: t, title: typeName(t), sub: typeHint(t) }))} />
              <div className="mt-3 flex flex-col gap-2.5">
                {percent ? <Field err={shown('pct')}><TextField label={f.type === 'discount' ? L('Скидка, %', 'Жеңілдік, %', 'Discount, %') : L('Дополнительный кешбек, %', 'Қосымша кешбэк, %', 'Extra cashback, %')} value={pct} onChange={v => setPct(decimal(v))} /></Field>
                  : f.type === 'nplus1' ? <>
                    <Field err={shown('target')}><TextField numeric label={L('Сколько упаковок купить', 'Неше қаптама алу керек', 'Packs to buy')} value={target} onChange={setTarget} /></Field>
                    <Field err={shown('free')}><TextField numeric label={L('Сколько упаковок в подарок', 'Неше қаптама сыйлыққа', 'Packs given free')} value={free} onChange={setFree} /></Field>
                  </>
                  : <>
                    <SelectField label={L('Считаем', 'Есептейміз', 'Count')} value={f.unit ?? 'pack'} options={[['pack', L('упаковки', 'қаптама', 'packs')], ['money', L('сумму закупок', 'сатып алу сомасы', 'the amount')]]} onPick={v => put({ unit: v as Promo['unit'] })} />
                    <Field err={shown('target')}><TextField numeric label={f.unit === 'money' ? L('Нужно купить на, ₸', 'Сатып алу сомасы, ₸', 'Amount to buy, ₸') : L('Нужно купить упаковок', 'Қанша қаптама керек', 'Packs to buy')} value={target} onChange={setTarget} /></Field>
                    <NameFields label={L('Подарок', 'Сыйлық', 'Gift')} value={gift} onChange={g => put({ gift: g })} error={shown('gift') || ''} />
                  </>}
              </div>
            </Card>
            <Card title={L('Название', 'Атауы', 'Name')}>
              <div className="flex flex-col gap-2.5 pt-1"><NameFields label={L('Название', 'Атауы', 'Name')} value={f.n} onChange={n => put({ n })} error={shown('n') || ''} />
                <div className="mt-1 flex items-center justify-between"><span className="text-[14px] font-medium">{L('Описание', 'Сипаттама', 'Description')}</span><LangTabs lang={lang} onPick={setLang} /></div>
                <textarea rows={3} value={f.d[lang]} placeholder={lang === 'ru' ? '' : f.d.ru} onChange={e => put({ d: { ...f.d, [lang]: e.target.value } })} aria-label={L('Описание', 'Сипаттама', 'Description')} className="w-full resize-y rounded-[10px] border border-line px-3 py-2 text-[14px] leading-5 outline-none placeholder:text-[#C4C6CC] focus:border-brand" />
              </div>
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <Card title={L('На какие товары', 'Қандай тауарларға', 'Which products')}>
              <RadioList label={L('Товары', 'Тауарлар', 'Products')} value={f.what} onPick={v => put({ what: v as Promo['what'], of: v === was?.what ? was.of : [] })} items={[{ id: 'item', title: L('Выбранные товары', 'Таңдалған тауарлар', 'Chosen products') }, { id: 'cat', title: L('Категории', 'Санаттар', 'Categories') }, { id: 'brand', title: L('Бренды', 'Брендтер', 'Brands') }, { id: 'all', title: L('Все товары', 'Барлық тауар', 'All products') }]} />
              {f.what !== 'all' && <div className="mt-2"><PickList title={{ item: L('Товары', 'Тауарлар', 'Products'), cat: L('Категории', 'Санаттар', 'Categories'), brand: L('Бренды', 'Брендтер', 'Brands') }[f.what]} items={items} value={f.of} onChange={of => put({ of })} bad={!!shown('of')} /><Problem>{shown('of')}</Problem></div>}
              {goods.length > 0 && <div className="mt-3 border-t border-line pt-2"><Info k={L('Товаров в акции', 'Акциядағы тауар', 'Products included')}>{goods.length}</Info><Info k={L('Производители', 'Өндірушілер', 'Producers')}>{factoriesOf(rec).map(x => SM.nm(SM.fac(x).name)).join(', ')}</Info></div>}
            </Card>
            <Card title={L('Для кого', 'Кімге', 'For whom')}>
              <RadioList label={L('Для кого', 'Кімге', 'For whom')} value={f.who} onPick={v => put({ who: v as Promo['who'], to: v === was?.who ? was.to : [] })} items={[{ id: 'all', title: L('Все клиенты', 'Барлық клиент', 'All clients') }, { id: 'agent', title: L('Клиенты агентов', 'Агент клиенттері', 'Clients of agents'), sub: L('Все магазины выбранных агентов, новые тоже', 'Таңдалған агенттердің барлық дүкені, жаңалары да', 'All shops of the chosen agents, new ones too') }, { id: 'shop', title: L('Выбранные магазины', 'Таңдалған дүкендер', 'Chosen shops') }]} />
              {f.who !== 'all' && <div className="mt-2"><PickList title={f.who === 'agent' ? L('Агенты', 'Агенттер', 'Agents') : L('Магазины', 'Дүкендер', 'Shops')} items={people} value={f.to} onChange={to => put({ to })} bad={!!shown('to')} /><Problem>{shown('to')}</Problem></div>}
            </Card>
            <Card title={L('Срок', 'Мерзімі', 'Dates')}>
              <div className="grid grid-cols-2 gap-2 pt-1"><DateField label={L('Начало', 'Басталуы', 'Start')} value={f.from} onChange={from => put({ from })} /><DateField label={L('Конец', 'Аяқталуы', 'End')} value={f.till} min={f.from} onChange={till => put({ till })} /></div>
              <Problem>{shown('dates')}</Problem>
              <div className="mt-2"><Switch label={L('Включена', 'Қосулы', 'Switched on')} on={!f.off} onChange={on => put({ off: !on })} /></div>
            </Card>
            {clash.length > 0 && <Card title={L('Пересекается с другой акцией', 'Басқа акциямен қиылысады', 'Overlaps with another promotion')}>
              <p className="text-[14px]">{clash.map(x => `«${SM.tx(x.n)}»`).join(', ')}</p>
              <p className="mt-1 text-[13px] text-muted">{f.type === 'nplus1' ? L('Упаковка засчитается только в одну из них: где для подарка нужно меньше.', 'Қаптама тек біреуіне есептеледі: сыйлыққа азырақ керегіне.', 'A pack counts in one of them only: the one that needs fewer packs.') : L('Проценты не складываются: сработает больший.', 'Пайыздар қосылмайды: үлкені қолданылады.', 'Percents don’t add up: the larger one works.')}</p>
            </Card>}
          </div>
        </div>
      )}
      {res && <Card title={L('Результат', 'Нәтиже', 'Results')} className="max-w-[640px]">
        <Info k={L('Заказы', 'Тапсырыстар', 'Orders')}>{res.orders}</Info><Info k={L('Клиенты', 'Клиенттер', 'Clients')}>{res.shops}</Info><Info k={givenName(was.type)}>{givenText(was) || 0}</Info>
      </Card>}
      {ask && was && (
        <Dialog title={L('Удалить акцию?', 'Акцияны жою керек пе?', 'Delete the promotion?')} onClose={() => setAsk(false)}
          footer={<><Btn onClick={() => setAsk(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={() => { nav('/admin/promos', { replace: true }); dropPromo(was.id); toast(L('Акция удалена', 'Акция жойылды', 'Promotion deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <p className="text-[15px]">{SM.tx(was.n)}</p>
        </Dialog>
      )}
    </div>
  )
}
const Field = ({ err, children }: { err: string | false; children: ReactNode }) => <div>{children}<Problem>{err}</Problem></div>
