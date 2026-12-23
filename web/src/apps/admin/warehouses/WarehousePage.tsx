import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { whName, whs } from '../../../sm/warehouses'
import { toast } from '../../../ui/Toast'
import { can, canSee } from '../access'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { RadioList } from '../ui/RadioList'
import { Tick } from '../ui/PickList'
import { TextField } from '../ui/TextField'
import { areaNames, biggestZone, cellCount, goodsIn, saveWh, usedLayout, vansOf, whyOpen } from './warehouseData'
import { whStatus } from './Warehouses'

/** /admin/warehouses/new and /:id — name, address, districts it delivers to, racks. */
export function WarehousePage() {
  const { id } = useParams()
  return id && !whs().some(w => w.id === id) ? <Navigate to="/admin/warehouses" replace /> : <Form key={id ?? 'new'} id={id} />
}

function Form({ id }: { id?: string }) {
  const SM = useSM()
  const nav = useNavigate(), back = useBack('/admin/warehouses')
  const w = whs().find(x => x.id === id), edit = can('warehouses', id ? 'edit' : 'create')
  const [f, setF] = useState({ name: w?.name ?? '', addr: w?.addr ?? '', areas: w?.areas ?? [], racks: String(w?.racks ?? ''), shelves: String(w?.shelves ?? ''), off: !!w?.off })
  const [tried, setTried] = useState(false)
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in')
  const [minR, minS] = id ? usedLayout(id) : [1, 1], room = biggestZone(), keep = id ? whyOpen(id) : ''
  const few = (n: number) => `${L('Не меньше', 'Кемінде', 'At least')} ${n}: ${L('там лежат товары', 'онда тауарлар жатыр', 'goods lie there')}`
  const err = {
    name: !f.name.trim() ? need : whs().some(x => x.id !== id && x.name.trim().toLowerCase() === f.name.trim().toLowerCase()) ? L('Такой склад уже есть', 'Мұндай қойма бар', 'This warehouse is already in the list') : '',
    addr: f.addr.trim() ? '' : need,
    racks: !+f.racks ? need : +f.racks > 99 ? L('Не больше 99', '99-дан аспауы керек', '99 at most') : +f.racks < minR ? few(minR) : '',
    shelves: !+f.shelves ? need : +f.shelves > 9 ? L('Не больше 9', '9-дан аспауы керек', '9 at most') : +f.shelves < minS ? few(minS)
      : !id && +f.racks * +f.shelves < room ? `${L('Мало ячеек: в одной зоне нужно', 'Ұяшық аз: бір аймаққа керек', 'Too few cells: a zone needs')} ${room}` : '',
  }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    const made = saveWh({ id, name: f.name.trim(), addr: f.addr.trim(), areas: f.areas, racks: +f.racks, shelves: +f.shelves, off: f.off || undefined })
    savedToast()
    if (!id) nav(`/admin/warehouses/${made}`, { replace: true })
  }
  const problem = (k: keyof typeof err) => tried && err[k] ? <p role="alert" className="-mt-1 px-1 text-[13px] text-[#D92D20]">{err[k]}</p> : null
  const s = w && whStatus(w)
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={w ? SM.nm(w.name) : L('Новый склад', 'Жаңа қойма', 'New warehouse')} aside={s && <span className={`text-[15px] font-semibold ${s.cls}`}>{s.t}</span>}
        actions={edit && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <div className="grid grid-cols-2 items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Склад', 'Қойма', 'Warehouse')}>
            {edit ? (
              <div className="flex flex-col gap-2.5 pt-1">
                <TextField autoFocus={!id} label={L('Название', 'Атауы', 'Name')} value={f.name} onChange={x => put({ name: x })} />{problem('name')}
                <TextField label={L('Адрес', 'Мекенжай', 'Address')} value={f.addr} onChange={x => put({ addr: x })} />{problem('addr')}
                <TextField numeric label={L('Стеллажей в зоне', 'Аймақтағы стеллаж', 'Racks in a zone')} value={f.racks} onChange={x => put({ racks: x })} />{problem('racks')}
                <TextField numeric label={L('Полок на стеллаже', 'Стеллаждағы сөре', 'Shelves on a rack')} value={f.shelves} onChange={x => put({ shelves: x })} />{problem('shelves')}
              </div>
            ) : w && <><Info k={L('Адрес', 'Мекенжай', 'Address')}>{SM.nm(w.addr)}</Info><Info k={L('Районы доставки', 'Жеткізу аудандары', 'Delivery districts')}>{areaNames(w)}</Info></>}
            {+f.racks > 0 && +f.shelves > 0 && <Info k={L('Всего ячеек', 'Барлық ұяшық', 'Cells in total')}>{SM.num(cellCount({ racks: +f.racks, shelves: +f.shelves }))}</Info>}
          </Card>
          {id && (
            <Card title={L('Сейчас на складе', 'Қазір қоймада', 'In it now')}>
              <Info k={L('Товаров в наличии', 'Бар тауарлар', 'Products in stock')}>{goodsIn(id)}</Info>
              <Info k={L('Машин', 'Көлік', 'Vans')}>{canSee('vehicles') ? <Link to="/admin/vehicles" className="text-brand hover:underline">{vansOf(id)}</Link> : vansOf(id)}</Info>
            </Card>
          )}
        </div>
        {edit && (
          <div className="flex flex-col gap-4">
            <Card title={L('Районы доставки', 'Жеткізу аудандары', 'Delivery districts')}>
              <p className="mb-2 text-[13px] text-muted">{L('Заказы из этих районов собирает этот склад. Заказы, уже отправленные на завод, остаются на прежнем.', 'Осы аудандардың тапсырыстарын осы қойма жинайды. Зауытқа жіберілген тапсырыстар бұрынғысында қалады.', 'This warehouse handles orders from these districts. Orders already sent to a factory stay where they are.')}</p>
              {dirOptions('districts', w?.areas).map(([a, t]) => {
                const mine = !!w?.areas.includes(a), on = f.areas.includes(a), other = whs().find(x => x.id !== id && x.areas.includes(a))
                return (
                  <button key={a} type="button" role="checkbox" aria-checked={on} disabled={mine} onClick={() => put({ areas: on ? f.areas.filter(x => x !== a) : [...f.areas, a] })}
                    className="-mx-2 flex min-h-10 w-[calc(100%+16px)] items-center gap-3 rounded-[10px] px-2 text-left text-[14px] enabled:hover:bg-canvas disabled:cursor-default">
                    <Tick on={on} /><span className="flex-1">{t}</span>{other && <span className="text-[13px] text-muted">{L('сейчас', 'қазір', 'now')}: {whName(other.id)}</span>}
                  </button>
                )
              })}
              {!!w?.areas.length && <p className="mt-2 text-[13px] text-muted">{L('Чтобы убрать район, отметьте его у другого склада.', 'Ауданды алу үшін оны басқа қоймада белгілеңіз.', 'To remove a district, tick it in another warehouse.')}</p>}
            </Card>
            {id && (
              <Card title={L('Состояние', 'Жағдайы', 'Condition')}>
                <RadioList label={L('Состояние', 'Жағдайы', 'Condition')} value={f.off ? 'off' : 'on'} onPick={x => put({ off: x === 'off' })} items={[
                  { id: 'on', title: whStatus({}).t }, { id: 'off', title: whStatus({ off: true }).t, sub: keep, disabled: !!keep || (!f.off && f.areas.length > 0) }]} />
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
