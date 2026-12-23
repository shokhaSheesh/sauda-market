import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import type { Store } from '../../../sm/catalog'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { can } from '../access'
import { Btn, Card, PageHead, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { SelectField } from '../ui/SelectField'
import { Steps } from '../ui/Steps'
import { TextField } from '../ui/TextField'
import { useQuery } from '../ui/useQuery'
import { AddAxis, Axes } from './Axes'
import { canDelete, check, deleteCard, formOf, newForm, saveForm, usedAxes, type Done, type Form } from './cardForm'
import { brands, cardRows, cats, hiddenText, SALE } from './catalogData'
import { BrandDialog, CatDialog } from './dialogs'
import { Photos } from './Photos'
import { NameFields, Problem, SkuFields } from './SkuFields'
import { LangTabs, Specs, type Lang } from './Specs'
import { Combos, VariantPhotos, Variants } from './Variants'

/** /admin/products/new and /admin/products/:id — a card with its variations, or a single product, in five steps (?step=). */
export function ProductPage() {
  const { id } = useParams(), SM = useSM()
  if (id && SM.prod(id)?.gid) return <Navigate to={`/admin/products/${SM.prod(id).gid}`} replace />   // a link to one variation opens its card
  return id && !formOf(id) ? <Navigate to="/admin/products" replace /> : <Page key={id ?? 'new'} id={id} />
}

const STEPS = ['main', 'specs', 'variants', 'price', 'photos'] as const
type StepId = typeof STEPS[number]
const stepName = (s: StepId): string => ({
  main: L('Основное', 'Негізгі', 'Main'), specs: L('Характеристики', 'Сипаттамалар', 'Characteristics'), variants: L('Варианты', 'Нұсқалар', 'Variants'),
  price: L('Цены и остатки', 'Баға мен қалдық', 'Prices and stock'), photos: L('Фото', 'Фото', 'Photos'),
})[s]

/** An unfinished form is kept in the browser tab: closing the page by mistake doesn't lose it. */
const draftKey = (id?: string) => `sauda.draft.${id ?? 'new'}`
const readDraft = (id?: string): Form | null => { try { return JSON.parse(sessionStorage.getItem(draftKey(id)) ?? 'null') } catch { return null } }
/** Row keys of a blank form differ every time, so they don't count as a change. */
const shape = (f: Form) => JSON.stringify({ ...f, rows: f.rows.map(r => ({ ...r, key: '' })) })

function Page({ id }: { id?: string }) {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/products')
  const [saved, setSaved] = useState<Form>(() => (id ? formOf(id)! : newForm()))
  const [f, setF] = useState<Form>(() => { const d = readDraft(id); return d ? { ...d, specs: d.specs ?? [] } : saved })
  const [tried, setTried] = useState<StepId[]>([])
  const { get, set } = useQuery()
  const [lang, setLang] = useState<Lang>('ru')
  const [ask, setAsk] = useState<'cat' | 'brand' | 'delete' | null>(null)
  const edit = can('products', id ? 'edit' : 'create'), add = can('categories', 'create'), dirty = shape(f) !== shape(saved), many = f.axes.length > 0
  useEffect(() => {
    try { if (dirty && edit) sessionStorage.setItem(draftKey(id), JSON.stringify(f)); else sessionStorage.removeItem(draftKey(id)) } catch { /* no room: the form still works */ }
  }, [f, dirty, edit, id])
  const put = (p: Partial<Form>) => setF(o => ({ ...o, ...p }))
  const apply = ([next, why]: Done): boolean => { if (why) toast(why, 'error'); else setF(next); return !why }
  const err = check(f), row = f.rows[0], brand = brands().find(b => b.id === f.brand), live = id ? cardRows().find(r => r.id === id) : undefined
  // fields to fix, step by step
  const bad: Record<StepId, boolean> = { main: !!(err.form.n || err.form.cat || err.form.brand), specs: !!err.form.specs, variants: !!err.form.axes, price: Object.keys(err.rows).length > 0, photos: false }
  // a new product goes forward one step at a time; a saved one opens any step
  const first = STEPS.findIndex(s => bad[s]), reach = id || first < 0 ? STEPS.length - 1 : first
  const at = Math.min(Math.max(0, STEPS.indexOf(get('step') as StepId)), reach), step = STEPS[at]
  const go = (s: StepId) => { set({ step: s === 'main' ? '' : s }); window.scrollTo?.(0, 0) }
  const none = { form: {}, rows: {} } as typeof err, shown = tried.includes(step) ? err : none
  const fix = (s: StepId) => {
    setTried(t => [...t, s]); go(s)
    toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error')
    setTimeout(() => document.querySelector('[role=alert]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
  }
  const next = () => { if (bad[step]) fix(step); else go(STEPS[at + 1]) }
  const save = () => {
    if (first >= 0) { setTried([...STEPS]); fix(STEPS[first]); return }
    const now = saveForm(f)
    sessionStorage.removeItem(draftKey(id)); savedToast()
    if (now !== id) { nav(`/admin/products/${now}`, { replace: true }); return }
    const fresh = formOf(now)!
    setSaved(fresh); setF(fresh); setTried([])
  }
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={id ? SM.tx(saved.n) : L('Новый товар', 'Жаңа тауар', 'New product')}
        aside={live && <span className={`whitespace-nowrap text-[15px] font-semibold ${SALE[live.st].cls}`}>{SALE[live.st].t()}</span>}
        sub={dirty && edit ? <>{L('Есть несохранённые изменения', 'Сақталмаған өзгерістер бар', 'There are unsaved changes')} · <button type="button" onClick={() => { setF(saved); setTried([]) }} className="font-medium text-brand hover:underline">{L('Отменить', 'Болдырмау', 'Undo')}</button></> : live && live.st === 'hidden' ? hiddenText(live.p) : ''}
        actions={<>
          {id && can('products', 'delete') && canDelete(saved) && <Btn className="text-[#D92D20]" onClick={() => setAsk('delete')}>{L('Удалить', 'Жою', 'Delete')}</Btn>}
          {!id && at > 0 && <Btn onClick={() => go(STEPS[at - 1])}>{L('Назад', 'Артқа', 'Back')}</Btn>}
          {!id && at < STEPS.length - 1 ? <Btn look="primary" onClick={next}>{L('Далее', 'Келесі', 'Next')}</Btn> : edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
        </>} />
      <Steps value={step} onPick={s => go(s as StepId)} items={STEPS.map((s, k) => ({ id: s, label: stepName(s), done: !bad[s] && (!!id || k < at), bad: bad[s] && tried.includes(s), locked: k > reach }))} />
      <fieldset disabled={!edit} className="contents">
        {step === 'main' && <>
          <Card title={L('Основное', 'Негізгі', 'Main')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <NameFields autoFocus={!id} label={many ? L('Общее название', 'Ортақ атауы', 'Shared name') : L('Название', 'Атауы', 'Name')} value={f.n} onChange={n => put({ n })} error={shown.form.n} />
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                <div><SelectField label={L('Категория', 'Санат', 'Category')} value={f.cat} bad={!!shown.form.cat} options={cats().map((c): [string, string] => [c.id, SM.tx(c)])} onPick={cat => put({ cat })} add={add ? { text: L('Новая категория', 'Жаңа санат', 'New category'), onClick: () => setAsk('cat') } : undefined} /><Problem>{shown.form.cat}</Problem></div>
                <div><SelectField label={L('Бренд', 'Бренд', 'Brand')} value={f.brand} bad={!!shown.form.brand} options={brands().map((b): [string, string] => [b.id, b.name])} onPick={b => put({ brand: b })} add={add ? { text: L('Новый бренд', 'Жаңа бренд', 'New brand'), onClick: () => setAsk('brand') } : undefined} /><Problem>{shown.form.brand}</Problem>
                  {brand && <p className="mt-1 px-1 text-[13px] text-muted">{L('Производитель', 'Өндіруші', 'Producer')}: {SM.nm(SM.fac(brand.dist).name)}</p>}</div>
                <SelectField label={L('Продаётся', 'Сатылады', 'Sold by')} value={f.unit} options={dirOptions('units', f.unit)} onPick={unit => put({ unit })} />
              </div>
            </div>
          </Card>
          <Card title={<span className="flex items-center justify-between">{L('Описание', 'Сипаттама', 'Description')}<LangTabs lang={lang} onPick={setLang} /></span>}>
            <textarea value={f.desc[lang]} onChange={e => put({ desc: { ...f.desc, [lang]: e.target.value } })} rows={5} placeholder={lang === 'ru' ? '' : f.desc.ru} aria-label={L('Описание', 'Сипаттама', 'Description')} className="mt-1 w-full resize-y rounded-[10px] border border-line px-3 py-2 text-[14px] leading-5 outline-none placeholder:text-[#C4C6CC] focus:border-brand" />
          </Card>
        </>}
        {step === 'specs' && <>
          <Card title={L('Хранение', 'Сақтау', 'Storage')}>
            <div className="grid grid-cols-2 gap-x-4 pt-1">
              <SelectField label={L('Хранение', 'Сақтау', 'Storage')} value={f.store} onPick={s => put({ store: s as Store })} options={[['dry', L('Обычное', 'Қалыпты', 'Normal')], ['cold', L('Холод, +2…+6 °C', 'Салқын, +2…+6 °C', 'Chilled, +2…+6 °C')], ['frozen', L('Заморозка, −18 °C', 'Мұздатылған, −18 °C', 'Frozen, −18 °C')]]} />
              <TextField numeric label={L('Срок годности, дней', 'Жарамдылық мерзімі, күн', 'Shelf life, days')} value={f.shelf} onChange={shelf => put({ shelf })} />
            </div>
          </Card>
          <Card title={<span className="flex items-center justify-between">{L('Характеристики', 'Сипаттамалар', 'Characteristics')}<LangTabs lang={lang} onPick={setLang} /></span>}>
            <p className="mb-3 text-[14px] text-muted">{L('Сведения о товаре: состав, страна, жирность. Клиент видит их на странице товара.', 'Тауар туралы мәлімет: құрамы, елі, майлылығы. Клиент оларды тауар бетінде көреді.', 'Facts about the product: ingredients, country, fat. The client sees them on the product page.')}</p>
            <Specs list={f.specs} taken={f.axes.map(a => a.id)} lang={lang} onChange={specs => put({ specs })} />
            <Problem>{shown.form.specs}</Problem>
          </Card>
        </>}
        {step === 'variants' && <>
          <Card title={L('Варианты', 'Нұсқалар', 'Variants')}>
            <p className="mb-4 text-[14px] text-muted">{L('Если товар бывает с разным вкусом, объёмом или весом. У каждого варианта свой штрихкод, цена и остаток. Один вариант — пропустите шаг.', 'Тауардың дәмі, көлемі немесе салмағы әртүрлі болса. Әр нұсқаның өз штрихкоды, бағасы мен қалдығы бар. Нұсқа біреу болса, қадамды өткізіп жіберіңіз.', 'For products that come in different flavours, volumes or weights. Every variant has its own barcode, price and stock. Only one? Skip this step.')}</p>
            {many ? <Axes f={f} apply={apply} /> : <AddAxis f={f} apply={apply} />}
            <Problem>{shown.form.axes}</Problem>
          </Card>
          {usedAxes(f).length > 0 && <Card><Combos f={f} apply={apply} /></Card>}
        </>}
        {step === 'price' && (usedAxes(f).length > 0
          ? <Card><Variants f={f} setF={setF} apply={apply} err={shown.rows} /></Card>
          : <Card title={L('Цена и упаковка', 'Бағасы мен қаптамасы', 'Price and pack')}>
              <div className="pt-1"><SkuFields f={f} r={row} err={shown.rows[row.key]} put={p => setF(o => ({ ...o, rows: [{ ...o.rows[0], ...p }] }))} /></div>
            </Card>)}
        {step === 'photos' && (usedAxes(f).length > 0 ? <>
          <Card title={L('Общие фото', 'Ортақ фото', 'Shared photos')}>
            <p className="mb-3 text-[14px] text-muted">{L('Показываются у вариантов без своих фото.', 'Өз фотосы жоқ нұсқаларда көрсетіледі.', 'Shown for variants without their own photos.')}</p>
            <Photos photos={f.photos} onChange={(add, next) => setF(o => ({ ...o, photos: [...(next ?? o.photos), ...add] }))} />
          </Card>
          <Card title={L('Фото вариантов', 'Нұсқалар фотосы', 'Photos of variants')}><VariantPhotos f={f} setF={setF} /></Card>
        </> : <Card title={L('Фото', 'Фото', 'Photos')}>
          <div className="pt-1"><Photos photos={[...f.photos, ...row.photos]} onChange={(add, next) => setF(o => ({ ...o, photos: [], rows: [{ ...o.rows[0], photos: [...(next ?? [...o.photos, ...o.rows[0].photos]), ...add] }] }))} /></div>
        </Card>)}
      </fieldset>
      {ask === 'cat' && <CatDialog onClose={() => setAsk(null)} onSaved={cat => put({ cat })} />}
      {ask === 'brand' && <BrandDialog onClose={() => setAsk(null)} onSaved={b => put({ brand: b })} />}
      {ask === 'delete' && (
        <Dialog title={L('Удалить товар?', 'Тауарды жою керек пе?', 'Delete the product?')} onClose={() => setAsk(null)}
          footer={<><Btn onClick={() => setAsk(null)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={() => { sessionStorage.removeItem(draftKey(id)); nav('/admin/products', { replace: true }); deleteCard(saved); toast(L('Товар удалён', 'Тауар жойылды', 'Product deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <p className="text-[15px]">{SM.tx(saved.n)}</p>
        </Dialog>
      )}
    </div>
  )
}
