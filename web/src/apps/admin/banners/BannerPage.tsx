import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { BANNER_H, BANNER_W, banners, bannerStat, bannerState, type Banner, type BannerTo } from '../../../sm/banners'
import { raffle } from '../../../sm/raffles'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { can } from '../access'
import { PhotoInput, takePhotos } from '../catalog/Photos'
import { Problem } from '../catalog/SkuFields'
import type { Lang } from '../catalog/Specs'
import { DateField } from '../ui/DateField'
import { Btn, Card, Info, PageHead, ReadOnly, useBack } from '../ui/Page'
import { PickList, type PickItem } from '../ui/PickList'
import { savedToast } from '../ui/QtyInput'
import { SelectField } from '../ui/SelectField'
import { Switch } from '../ui/Switch'
import { BANNER_STATE, blank, ctr, dropBanner, goneText, kindName, KINDS, saveBanner, targets } from './bannerData'

/** /admin/banners/new and /admin/banners/:id */
export function BannerPage() {
  const { id } = useParams(), b = banners().find(x => x.id === id)
  return id && !b ? <Navigate to="/admin/banners" replace /> : <BannerForm key={id ?? 'new'} was={b} />
}

const LANGS: [Lang, string][] = [['ru', 'Русский'], ['kk', 'Қазақша'], ['en', 'English']]
function BannerForm({ was }: { was?: Banner }) {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/banners')
  const [f, setF] = useState<Banner>(() => structuredClone(was ?? blank())), [tried, setTried] = useState(false), [ask, setAsk] = useState(false)
  const put = (p: Partial<Banner>) => setF(o => ({ ...o, ...p })), many = f.kind === 'cat' || f.kind === 'item'
  const err = {
    to: f.to.length ? '' : L('Выберите, что открыть', 'Нені ашатынын таңдаңыз', 'Choose what to open'), img: LANGS.every(([l]) => f.img[l]) ? '' : L('Загрузите баннер на всех трёх языках', 'Баннерді үш тілде де жүктеңіз', 'Upload the banner in all three languages'),
    dates: !f.from || !f.till ? L('Укажите начало и конец', 'Басталуы мен аяқталуын көрсетіңіз', 'Set the start and the end') : f.till < f.from ? L('Конец раньше начала', 'Соңы басынан ерте', 'The end is before the start') : '',
  }
  /** Empty dates are taken from the promotion or the draw. */
  const pick = (to: string) => {
    const pr = f.kind === 'promo' && SM.promo(to), r = f.kind === 'raffle' ? raffle(to) : undefined
    put({ to: [to], ...(f.till ? {} : pr ? { from: pr.from, till: pr.till } : r ? { till: SM.addDays(r.date, -1) } : {}) })
  }
  const items: PickItem[] = f.kind === 'cat' ? SM.D.cats.filter((c: any) => !c.off || f.to.includes(c.id)).map((c: any) => ({ id: c.id, title: SM.tx(c) }))
    : SM.D.products.filter((p: any) => !SM.hiddenBy(p) || f.to.includes(p.id)).map((p: any) => ({ id: p.id, title: SM.pname(p), sub: p.barcode, img: <ProductThumb p={p} /> }))
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    const id = saveBanner(f)
    savedToast()
    if (!was) nav(`/admin/banners/${id}`, { replace: true })
  }
  const st = was && bannerState(was), s = was && bannerStat(was.id)
  const edit = can('banners', was ? 'edit' : 'create')
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={was ? L('Баннер', 'Баннер', 'Banner') : L('Новый баннер', 'Жаңа баннер', 'New banner')} aside={st && <span className={`whitespace-nowrap text-[15px] font-semibold ${BANNER_STATE[st].cls}`}>{BANNER_STATE[st].t()}</span>} sub={st === 'gone' && was ? goneText(was.kind) : undefined}
        actions={<>{was && can('banners', 'delete') && <Btn className="text-[#D92D20]" onClick={() => setAsk(true)}>{L('Удалить', 'Жою', 'Delete')}</Btn>}{edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}</>} />
      <ReadOnly on={!edit}>
      <Card title={L('Картинки', 'Суреттер', 'Pictures')}>
        <p className="mb-3 text-[13px] text-muted">{L(`Готовый баннер с текстом, ${BANNER_W} × ${BANNER_H} px. У картинки других пропорций обрежутся края.`, `Мәтіні бар дайын баннер, ${BANNER_W} × ${BANNER_H} px. Басқа пропорциядағы суреттің шеті қиылады.`, `A finished banner with its text, ${BANNER_W} × ${BANNER_H} px. A picture of another shape gets its edges cut.`)}</p>
        <div className="grid grid-cols-3 gap-4">{LANGS.map(([l, name]) => <Slot key={l} name={name} value={f.img[l]} bad={tried && !f.img[l]} onChange={k => setF(o => ({ ...o, img: { ...o.img, [l]: k } }))} />)}</div>
        <Problem>{tried && err.img}</Problem>
      </Card>
      <div className="grid grid-cols-2 items-start gap-4">
        <Card title={L('Что открывает', 'Нені ашады', 'What it opens')}>
          <div className="flex flex-col gap-2.5 pt-1">
            <SelectField label={L('Тип', 'Түрі', 'Type')} value={f.kind} options={KINDS.map((k): [string, string] => [k, kindName(k)])} onPick={v => put({ kind: v as BannerTo, to: v === was?.kind ? was.to : [] })} />
            <div>{many ? <PickList key={f.kind} title={kindName(f.kind)} items={items} value={f.to} onChange={to => put({ to })} bad={tried && !!err.to} />
              : <SelectField key={f.kind} label={kindName(f.kind)} value={f.to[0] ?? ''} options={targets(f.kind, f.to[0])} onPick={pick} bad={tried && !!err.to} />}<Problem>{tried && err.to}</Problem></div>
            {many && f.to.length > 1 && <p className="px-1 text-[13px] text-muted">{L('Клиент увидит все эти товары одним списком.', 'Клиент бұл тауарлардың бәрін бір тізімде көреді.', 'The client sees all these products in one list.')}</p>}
          </div>
        </Card>
        <div className="flex flex-col gap-4">
          <Card title={L('Срок', 'Мерзімі', 'Dates')}>
            <div className="grid grid-cols-2 gap-2 pt-1"><DateField label={L('Начало', 'Басталуы', 'Start')} value={f.from} onChange={from => put({ from })} /><DateField label={L('Конец', 'Аяқталуы', 'End')} value={f.till} min={f.from} onChange={till => put({ till })} /></div>
            <Problem>{tried && err.dates}</Problem>
            <div className="mt-2"><Switch label={L('Включён', 'Қосулы', 'Switched on')} on={!f.off} onChange={on => put({ off: !on })} /></div>
          </Card>
          {s && <Card title={L('Результат', 'Нәтиже', 'Results')}><Info k={L('Показы', 'Көрсетілім', 'Views')}>{SM.num(s.v)}</Info><Info k={L('Нажатия', 'Басу', 'Taps')}>{SM.num(s.c)}{ctr(was!) && ` · ${ctr(was!)}`}</Info></Card>}
        </div>
      </div>
      </ReadOnly>
      {ask && was && (
        <Dialog title={L('Удалить баннер?', 'Баннерді жою керек пе?', 'Delete the banner?')} onClose={() => setAsk(false)}
          footer={<><Btn onClick={() => setAsk(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={() => { nav('/admin/banners', { replace: true }); dropBanner(was.id); toast(L('Баннер удалён', 'Баннер жойылды', 'Banner deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <img src={SM.photo(SM.tx(was.img)) ?? ''} alt="" className="w-full rounded-[14px]" />
        </Dialog>
      )}
    </div>
  )
}

/** The picture for one language, shown the way the client sees it. A click or a dropped file replaces it. */
function Slot({ name, value, bad, onChange }: { name: string; value: string; bad: boolean; onChange: (key: string) => void }) {
  const SM = useSM()
  const [over, setOver] = useState(false), src = SM.photo(value)
  return (
    <div onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
      onDrop={async e => { e.preventDefault(); setOver(false); const file = [...e.dataTransfer.files].find(x => x.type.startsWith('image/')); if (!file) return; const [k] = await takePhotos([file], BANNER_W); if (k) onChange(k) }}>
      <div className="mb-1.5 flex h-6 items-center justify-between text-[14px]"><span className="font-medium">{name}</span>{src && <button type="button" onClick={() => onChange('')} className="text-[13px] text-muted hover:text-[#D92D20]">{L('Удалить', 'Жою', 'Delete')}</button>}</div>
      <div style={{ aspectRatio: BANNER_W / BANNER_H }} className="relative">
        <PhotoInput max={BANNER_W} label={`${src ? L('Заменить', 'Ауыстыру', 'Replace') : L('Загрузить', 'Жүктеу', 'Upload')}: ${name}`} onPick={k => onChange(k[0])}
          className={`group absolute inset-0 flex flex-col items-center justify-center gap-1 overflow-hidden rounded-[16px] text-[13px] ${over ? 'ring-2 ring-brand' : ''} ${src ? 'bg-canvas' : `border border-dashed ${bad ? 'border-[#D92D20]' : 'border-[#C4C6CC]'} text-muted hover:border-brand hover:text-brand`}`}>
          {src ? <><img src={src} alt="" className="absolute inset-0 size-full object-cover" /><span className="absolute inset-0 hidden place-items-center bg-black/45 text-[14px] font-semibold text-white group-hover:grid group-focus-visible:grid">{L('Заменить', 'Ауыстыру', 'Replace')}</span></>
            : <><Icon name="camera" size={22} />{L('Загрузить', 'Жүктеу', 'Upload')}</>}
        </PhotoInput>
      </div>
    </div>
  )
}
