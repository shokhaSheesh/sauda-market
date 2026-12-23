import { useState } from 'react'
import { L } from '../../../sm/useSM'
import { cleanLogin, loginOf, loginTaken, MIN_PASS, newPass, setAccount, suggestLogin } from '../../../sm/accounts'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { Problem } from '../catalog/SkuFields'
import { Btn, Card, Info } from './Page'
import { TextField } from './TextField'

export type Issued = { login: string; pass: string }
/** Login and password of a person on their form. A new person gets both; later the password can only be replaced, not seen. */
export function useAccount(id: string | undefined, name: string) {
  const [typed, setLogin] = useState<string | null>(id ? loginOf(id) : null), [pass, setPass] = useState(''), [change, setChange] = useState(!id || !loginOf(id))
  const login = typed ?? suggestLogin(name, id)
  const err = {
    login: login.length < 3 ? L('Не меньше 3 символов: латиница и цифры', 'Кемінде 3 таңба: латын әріптері мен сандар', 'At least 3 characters: Latin letters and digits') : loginTaken(login, id) ? L('Этот логин уже занят', 'Бұл логин бос емес', 'This login is already used') : '',
    pass: change && pass.length < MIN_PASS ? L(`Не меньше ${MIN_PASS} символов`, `Кемінде ${MIN_PASS} таңба`, `At least ${MIN_PASS} characters`) : '',
  }
  /** Saves for the person; returns what to hand over when there is a new password. */
  const save = (person: string): Issued | null => {
    setAccount(person, login, change ? pass : '')
    const out = change ? { login, pass } : null
    setPass(''); setChange(false); setLogin(login)
    return out
  }
  return { login, setLogin, pass, setPass, change, setChange, err, bad: !!(err.login || err.pass), save, isNew: !id }
}

export function AccountCard({ acc, tried, app }: { acc: ReturnType<typeof useAccount>; tried: boolean; app?: boolean }) {
  return (
    <Card title={app ? L('Вход в приложение', 'Қосымшаға кіру', 'App sign-in') : L('Вход в панель', 'Панельге кіру', 'Panel sign-in')}>
      <div className="flex flex-col gap-2.5 pt-1">
        <div><TextField label={L('Логин', 'Логин', 'Login')} value={acc.login} onChange={v => acc.setLogin(cleanLogin(v))} /><Problem>{tried && acc.err.login}</Problem></div>
        {acc.change ? (
          <div>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1"><TextField autoFocus={!acc.isNew} label={acc.isNew ? L('Пароль', 'Құпиясөз', 'Password') : L('Новый пароль', 'Жаңа құпиясөз', 'New password')} value={acc.pass} onChange={v => acc.setPass(v.replace(/\s/g, '').slice(0, 40))} /></div>
              <Btn onClick={() => acc.setPass(newPass())}>{L('Создать', 'Жасау', 'Generate')}</Btn>
              {!acc.isNew && <Btn onClick={() => { acc.setChange(false); acc.setPass('') }}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn>}
            </div>
            <Problem>{tried && acc.err.pass}</Problem>
          </div>
        ) : <div><Btn onClick={() => acc.setChange(true)}>{L('Сменить пароль', 'Құпиясөзді ауыстыру', 'Change password')}</Btn></div>}
      </div>
    </Card>
  )
}

/** Shown once after saving a new password: it can't be seen later. */
export function IssuedDialog({ data, name, app, onClose }: { data: Issued; name: string; app?: boolean; onClose: () => void }) {
  const login = L('Логин', 'Логин', 'Login'), pass = L('Пароль', 'Құпиясөз', 'Password')
  const copy = () => navigator.clipboard.writeText(`Sauda Market\n${login}: ${data.login}\n${pass}: ${data.pass}`).then(
    () => toast(L('Скопировано', 'Көшірілді', 'Copied')), () => toast(L('Не удалось скопировать', 'Көшіру мүмкін болмады', 'Couldn’t copy'), 'error'))
  return (
    <Dialog title={L('Данные для входа', 'Кіру деректері', 'Sign-in details')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Готово', 'Дайын', 'Done')}</Btn><Btn look="primary" onClick={copy}>{L('Скопировать', 'Көшіру', 'Copy')}</Btn></>}>
      <Info k={L('Сотрудник', 'Қызметкер', 'Person')}>{name}</Info>
      <Info k={L('Куда входить', 'Қайда кіреді', 'Where')}>{app ? L('Приложение агента и доставщика', 'Агент пен курьер қосымшасы', 'Agent and courier app') : L('Админка и склад', 'Әкімші және қойма', 'Admin & warehouse')}</Info>
      <Info k={login}><b className="font-semibold">{data.login}</b></Info>
      <Info k={pass}><b className="font-semibold">{data.pass}</b></Info>
      <p className="pt-2 text-[13px] text-muted">{L('Передайте их сотруднику. Позже пароль нельзя посмотреть, только сменить.', 'Оларды қызметкерге беріңіз. Кейін құпиясөзді көру мүмкін емес, тек ауыстыруға болады.', 'Hand them over now. Later the password can only be changed, not viewed.')}</p>
    </Dialog>
  )
}
