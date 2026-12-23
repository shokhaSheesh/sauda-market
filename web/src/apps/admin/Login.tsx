import { Navigate, useLocation, useNavigate } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { checkAccount } from '../../sm/accounts'
import { STAFF0, staff, staffById } from '../../sm/staff'
import { Logo } from '../../ui/Brand'
import { LoginForm } from '../../ui/LoginForm'
import { canSee, homePath, rolesText, signedIn, signIn, type PageId } from './access'

/** /admin/login — accounts are created in «Сотрудники». After signing in the person returns to the page they wanted. */
export function Login() {
  useSM()
  const nav = useNavigate(), from: string = useLocation().state?.from ?? '/admin'
  // the previous person may have left from a page this one can't open
  const to = () => (canSee(from.split(/[/?]/)[2] as PageId) ? from : homePath())
  if (signedIn()) return <Navigate to={to()} replace />
  const enter = (login: string, pass: string) => {
    const s = checkAccount(staff(), login, pass)
    if (typeof s === 'string') return s
    signIn(s.id); nav(to(), { replace: true })
    return ''
  }
  return (
    <div className="flex flex-1 items-center justify-center bg-canvas p-8">
      <section className="w-[400px] rounded-2xl bg-white p-8">
        <Logo size={44} />
        <h1 className="mb-5 mt-4 text-[24px] font-bold tracking-[-0.4px]">{L('Вход в панель', 'Панельге кіру', 'Sign in to the panel')}</h1>
        <LoginForm onSubmit={enter} help={L('Логин и пароль выдаёт админ', 'Логин мен құпиясөзді әкімші береді', 'The admin gives you the login and password')}
          demo={STAFF0.map(x => staffById(x.id)!).filter(s => !s.off).map(s => ({ id: s.id, text: rolesText(s) }))} />
      </section>
    </div>
  )
}
