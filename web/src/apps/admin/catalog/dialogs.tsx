import { useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Dialog } from '../../../ui/Dialog'
import { can } from '../access'
import { Btn, ReadOnly } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { SelectField } from '../ui/SelectField'
import { Switch } from '../ui/Switch'
import { TextField } from '../ui/TextField'
import { zones } from '../stock/stockData'
import { brands, cats, deleteBrand, deleteCat, producers, productsOf, same, saveBrand, saveCat, type Brand, type Cat } from './catalogData'
import { Photos } from './Photos'
import { NameFields, Problem } from './SkuFields'

const need = () => L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')
function Foot({ onDelete, onClose, onSave }: { onDelete?: () => void; onClose: () => void; onSave?: () => void }) {
  return <>
    {onDelete && <Btn onClick={onDelete} className="mr-auto text-[#D92D20]">{L('Удалить', 'Жою', 'Delete')}</Btn>}
    <Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn>{onSave && <Btn look="primary" onClick={onSave}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
  </>
}

/** Categories and brands share one page, and so one set of rights. */
const mayEdit = (old: unknown) => can('categories', old ? 'edit' : 'create')

/** Opened from the list and from the product form. */
export function CatDialog({ c, onClose, onSaved }: { c?: Cat; onClose: () => void; onSaved?: (id: string) => void }) {
  const [n, setN] = useState({ ru: c?.ru ?? '', kk: c?.kk ?? '', en: c?.en ?? '' }), [zone, setZone] = useState(c?.zone ?? ''), [photo, setPhoto] = useState(c?.photo ?? ''), [off, setOff] = useState(!!c?.off), [tried, setTried] = useState(false)
  const err = { n: !n.ru.trim() ? need() : cats().some(x => x.id !== c?.id && same(x.ru, n.ru)) ? L('Такая категория уже есть', 'Мұндай санат бар', 'This category already exists') : '', zone: zone ? '' : L('Выберите зону', 'Аймақты таңдаңыз', 'Choose a zone') }
  const save = () => { setTried(true); if (err.n || err.zone) return; const id = saveCat({ id: c?.id, ...n, ru: n.ru.trim(), zone, photo: photo || undefined, off }); savedToast(); onSaved?.(id); onClose() }
  return (
    <Dialog title={c ? SM.tx(c) : L('Новая категория', 'Жаңа санат', 'New category')} onClose={onClose}
      footer={<Foot onClose={onClose} onSave={mayEdit(c) ? save : undefined} onDelete={c && can('categories', 'delete') && !productsOf('cat', c.id).length ? () => { deleteCat(c.id); savedToast(); onClose() } : undefined} />}>
      <ReadOnly on={!mayEdit(c)}><div className="flex flex-col gap-2.5">
        <NameFields autoFocus={!c} label={L('Название', 'Атауы', 'Name')} value={n} onChange={setN} error={tried ? err.n : ''} />
        <div><SelectField label={L('Зона склада', 'Қойма аймағы', 'Warehouse zone')} value={zone} options={zones()} onPick={setZone} /><Problem>{tried && err.zone}</Problem></div>
        <p className="px-1 text-[13px] text-muted">{L('Здесь новым товарам назначается ячейка. Холодные и замороженные всегда идут в холодную зону.', 'Жаңа тауарларға ұяшық осы жерден беріледі. Салқын және мұздатылғандар әрқашан салқын аймаққа барады.', 'New products get a cell here. Chilled and frozen ones always go to the cold zone.')}</p>
        <h4 className="mt-1 text-[14px] font-semibold">{L('Картинка', 'Сурет', 'Picture')}</h4>
        <Photos photos={photo ? [photo] : []} onChange={(add, next) => setPhoto(add[0] ?? next?.[0] ?? '')} />
        {!photo && <p className="px-1 text-[13px] text-muted">{L('Без картинки клиент видит фото товара из этой категории.', 'Сурет болмаса, клиент осы санаттағы тауар фотосын көреді.', 'Without a picture the client sees a product photo from this category.')}</p>}
        <Switch label={L('Видна клиентам', 'Клиенттерге көрінеді', 'Visible to clients')} on={!off} onChange={v => setOff(!v)} />
      </div></ReadOnly>
    </Dialog>
  )
}

export function BrandDialog({ b, onClose, onSaved }: { b?: Brand; onClose: () => void; onSaved?: (id: string) => void }) {
  const [name, setName] = useState(b?.name ?? ''), [dist, setDist] = useState(b?.dist ?? ''), [off, setOff] = useState(!!b?.off), [tried, setTried] = useState(false)
  const err = { name: !name.trim() ? need() : brands().some(x => x.id !== b?.id && same(x.name, name)) ? L('Такой бренд уже есть', 'Мұндай бренд бар', 'This brand already exists') : '', dist: dist ? '' : L('Выберите производителя', 'Өндірушіні таңдаңыз', 'Choose a producer') }
  const save = () => { setTried(true); if (err.name || err.dist) return; const id = saveBrand({ id: b?.id, name: name.trim(), dist, off }); savedToast(); onSaved?.(id); onClose() }
  return (
    <Dialog title={b?.name ?? L('Новый бренд', 'Жаңа бренд', 'New brand')} onClose={onClose}
      footer={<Foot onClose={onClose} onSave={mayEdit(b) ? save : undefined} onDelete={b && can('categories', 'delete') && !productsOf('brand', b.id).length ? () => { deleteBrand(b.id); savedToast(); onClose() } : undefined} />}>
      <ReadOnly on={!mayEdit(b)}><div className="flex flex-col gap-2.5">
        <div><TextField autoFocus={!b} label={L('Название', 'Атауы', 'Name')} value={name} onChange={setName} onEnter={save} /><Problem>{tried && err.name}</Problem></div>
        <div><SelectField label={L('Производитель', 'Өндіруші', 'Producer')} value={dist} options={producers().map((f): [string, string] => [f.id, SM.nm(f.name)])} onPick={setDist} /><Problem>{tried && err.dist}</Problem></div>
        {b && dist !== b.dist && <p className="px-1 text-[13px] text-muted">{L('Товары бренда будут заказываться у нового производителя.', 'Бренд тауарлары жаңа өндірушіден тапсырылады.', 'The brand’s products will be ordered from the new producer.')}</p>}
        <Switch label={L('Виден клиентам', 'Клиенттерге көрінеді', 'Visible to clients')} on={!off} onChange={v => setOff(!v)} />
      </div></ReadOnly>
    </Dialog>
  )
}
