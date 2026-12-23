import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { conf, PAYS, saveConf } from '../../../sm/settings'
import { toast } from '../../../ui/Toast'
import { canEdit } from '../access'
import { Problem } from '../catalog/SkuFields'
import { digits, phoneInput } from '../delivery/deliveryData'
import { Btn, Card, PageHead, ReadOnly } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { Switch } from '../ui/Switch'
import { TextField } from '../ui/TextField'

/** /admin/settings — one form for the rules all three apps follow. */
export function SettingsPage() {
  const SM = useSM()
  const [f, setF] = useState(() => { const c = conf(); return { ...c, legal: SM.nm(c.legal) as string, minOrder: String(c.minOrder), dayFrom: String(c.dayFrom), dayTo: String(c.dayTo), gps: String(c.gps), cashLimit: c.cashLimit ? String(c.cashLimit) : '' } })
  const [tried, setTried] = useState(false)
  const put = (p: Partial<typeof f>) => setF(o => ({ ...o, ...p }))
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in'), bank = !!(f.bank.trim() || f.iik || f.bik)
  const err = {
    minOrder: +f.minOrder > 0 ? '' : need,
    days: !+f.dayFrom || !+f.dayTo ? need : +f.dayFrom > +f.dayTo ? L('«От» больше, чем «до»', '«Бастап» мәні «дейін» мәнінен үлкен', '“From” is more than “to”') : +f.dayTo > 30 ? L('Не больше 30 дней', '30 күннен аспасын', 'No more than 30 days') : '',
    pays: PAYS.deliv.every(k => f.offPays.includes(k)) ? L('Оставьте хотя бы один способ оплаты доставщику', 'Курьерге төлеудің кемінде бір тәсілін қалдырыңыз', 'Keep at least one way to pay the courier') : '',
    support: digits(f.support).length < 10 ? L('Введите номер полностью', 'Нөмірді толық енгізіңіз', 'Enter the full number') : '',
    gps: +f.gps < 50 ? L('Не меньше 50 м', 'Кемінде 50 м', 'At least 50 m') : '',
    legal: f.legal.trim() ? '' : need,
    bin: f.bin.length === 12 ? '' : L('12 цифр', '12 сан', '12 digits'),
    bank: bank && !f.bank.trim() ? need : '',
    iik: bank && !/^KZ[0-9A-Z]{18}$/.test(f.iik) ? L('KZ и ещё 18 знаков', 'KZ және тағы 18 таңба', 'KZ and 18 more characters') : '',
    bik: bank && !/^[0-9A-Z]{8}$/.test(f.bik) ? L('8 знаков', '8 таңба', '8 characters') : '',
  }
  const save = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) { toast(L('Проверьте поля', 'Өрістерді тексеріңіз', 'Check the fields'), 'error'); return }
    const was = conf().legal
    saveConf({ ...f, minOrder: +f.minOrder, dayFrom: +f.dayFrom, dayTo: +f.dayTo, gps: +f.gps, cashLimit: +f.cashLimit || 0, legal: f.legal.trim() === SM.nm(was) ? was : f.legal.trim(), bank: f.bank.trim() })
    setTried(false); savedToast()
  }
  const code = (v: string, n: number) => v.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, n)
  const bad = (k: keyof typeof err) => <Problem>{tried && err[k]}</Problem>
  const note = (t: string) => <p className="px-1 text-[13px] text-muted">{t}</p>
  const groups: [string, readonly string[]][] = [[L('Доставщику', 'Курьерге', 'To the courier'), PAYS.deliv], [L('Сразу', 'Бірден', 'Now'), PAYS.now], [L('Позже', 'Кейін', 'Later'), PAYS.later]]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin title={L('Общие настройки', 'Жалпы баптаулар', 'General settings')} actions={canEdit('settings') && <Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>} />
      <ReadOnly on={!canEdit('settings')}><div className="grid grid-cols-2 items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Заказ и доставка', 'Тапсырыс және жеткізу', 'Orders and delivery')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <div><TextField numeric label={L('Минимальный заказ, ₸', 'Ең аз тапсырыс, ₸', 'Minimum order, ₸')} value={f.minOrder} onChange={v => put({ minOrder: v })} />{bad('minOrder')}</div>
              <div>
                <div className="grid grid-cols-2 gap-2.5">
                  <TextField numeric label={L('Доставка от, дней', 'Жеткізу, күннен', 'Delivery from, days')} value={f.dayFrom} onChange={v => put({ dayFrom: v })} />
                  <TextField numeric label={L('до, дней', 'күнге дейін', 'to, days')} value={f.dayTo} onChange={v => put({ dayTo: v })} />
                </div>{bad('days')}
              </div>
              {note(L('Новый срок действует для новых заказов.', 'Жаңа мерзім жаңа тапсырыстарға қолданылады.', 'New days apply to new orders.'))}
            </div>
          </Card>
          <Card title={L('Способы оплаты', 'Төлем тәсілдері', 'Payment methods')}>
            {groups.map(([t, keys]) => (
              <div key={t} className="border-b border-line py-1 last:border-b-0">
                <p className="px-1 pt-1 text-[13px] text-muted">{t}</p>
                {keys.map(k => <Switch key={k} label={SM.tx(SM.D.pays[k])} on={!f.offPays.includes(k)} onChange={on => put({ offPays: on ? f.offPays.filter(x => x !== k) : [...f.offPays, k] })} />)}
              </div>
            ))}
            {bad('pays')}
          </Card>
        </div>
        <div className="flex flex-col gap-4">
          <Card title={L('Агенты и доставщики', 'Агенттер мен курьерлер', 'Agents and couriers')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <div><TextField numeric label={L('Визит засчитывается, м от точки', 'Сапар есептеледі, нүктеден м', 'Visit counts within, m')} value={f.gps} onChange={v => put({ gps: v })} />{bad('gps')}</div>
              <TextField numeric label={L('Лимит наличных у доставщика, ₸', 'Курьердегі қолма-қол лимиті, ₸', 'Courier’s cash limit, ₸')} value={f.cashLimit} onChange={v => put({ cashLimit: v })} placeholder={L('без лимита', 'лимитсіз', 'no limit')} />
              {note(L('Больше лимита: доставщик увидит просьбу сдать кассу.', 'Лимиттен асса, курьер кассаны тапсыру туралы хабар көреді.', 'Over the limit, the courier is asked to hand the cash in.'))}
              <div><TextField label={L('Телефон поддержки', 'Қолдау телефоны', 'Support phone')} value={f.support} onChange={v => put({ support: phoneInput(v) })} placeholder="+7 700 000 00 00" />{bad('support')}</div>
            </div>
          </Card>
          <Card title={L('Реквизиты Sauda', 'Sauda деректемелері', 'Sauda’s company details')}>
            <div className="flex flex-col gap-2.5 pt-1">
              <div><TextField label={L('Юрлицо', 'Заңды тұлға', 'Legal entity')} value={f.legal} onChange={v => put({ legal: v })} />{bad('legal')}</div>
              <div><TextField label={L('БИН', 'БСН', 'BIN')} value={f.bin} onChange={v => put({ bin: v.replace(/\D/g, '').slice(0, 12) })} />{bad('bin')}</div>
              <div><TextField label={L('Банк', 'Банк', 'Bank')} value={f.bank} onChange={v => put({ bank: v })} />{bad('bank')}</div>
              <div><TextField label={L('ИИК', 'ЖСК', 'IBAN')} value={f.iik} onChange={v => put({ iik: code(v, 20) })} placeholder="KZ…" />{bad('iik')}</div>
              <div><TextField label={L('БИК', 'БСК', 'BIC')} value={f.bik} onChange={v => put({ bik: code(v, 8) })} />{bad('bik')}</div>
              {note(L('Клиент видит их в «Долгах», когда заполнен счёт.', 'Шот толтырылса, клиент оларды «Қарыздардан» көреді.', 'The client sees them in Debts once the account is filled in.'))}
            </div>
          </Card>
        </div>
      </div></ReadOnly>
    </div>
  )
}
