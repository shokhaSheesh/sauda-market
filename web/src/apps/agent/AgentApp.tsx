import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { PhoneFrame } from '../../shell/PhoneFrame'
import { Icon } from '../../ui/Icon'
import { ScreenHeader } from '../shop/ScreenHeader'
import { AgentTabBar, AGENT_TABS } from './AgentTabBar'
import { AgentProfile, ProfileDetails } from './AgentProfile'
import { RouteHome } from './RouteHome'
import { VisitScreen } from './VisitScreen'
import { Clients } from './Clients'
import { ClientCard } from './ClientCard'
import { ClientOrders } from './ClientOrders'
import { Plan, PlanHistory, Rating } from './Plan'
import { NotificationsView } from '../shop/Notifications'
import { readStaff, staffNotifs } from './staffNotifs'
import { CourierHome } from './CourierHome'
import { Delivery } from './Delivery'
import { DeliveryItems } from './DeliveryItems'
import { Handover } from './Handover'
import { ClientNew } from './ClientNew'
import { VisitCalendar } from './VisitCalendar'
import { HOME, role, signedIn, signIn, signOut, roleByPhone, demoPhones, type Role } from './role'
import { StaffWelcome } from './login/StaffWelcome'
import { PhoneNumber, fmtPhone } from '../shop/login/PhoneNumber'
import { SmsCode } from '../shop/login/SmsCode'

/* URL map of the agent + courier app (mounted at /agent). One app, the role picks the workspace:
 *   sign-in: /agent/welcome · /agent/login/phone · /agent/login/sms (no sign-up: the phone number decides the role)
 *   agent:   /agent (route) · /agent/clients · /agent/plan · /agent/plan/rating · /agent/plan/history
 *   courier: /agent/courier (deliveries) · /agent/courier/van · /agent/courier/cash
 *   both:    /agent/notifications · /agent/profile (the demo role switch is above the phone, in DemoShell) · /agent/profile/details
 *   visits:  /agent?d=YYYY-MM-DD (a day of this week) · /agent/calendar?d= (every visit)
 *   visit:   /agent/visit/:id (GPS → QR → training → first order → finish)
 *   clients: /agent/clients (?stage=lead|train|live&q=) · /agent/clients/new · /agent/clients/:id (?qr=1 opens the owner's QR) · /agent/clients/:id/orders
 *   delivery: /agent/courier/:id · /agent/courier/:id/items · /agent/courier/:id/handover (goods → signature → payment) */

/** Agent + courier app. Screens are added here as they are ported from prototype/js/agent.js. */
export function AgentApp() {
  useSM()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const r = role()
  // the tab bar follows the URL (a courier link opens the courier workspace), profile follows the saved role
  const tabRole: Role = pathname.startsWith('/agent/courier') ? 'courier' : pathname === '/agent/profile' ? r : 'agent'
  const showTabs = AGENT_TABS[tabRole].some(t => t.path === pathname)

  const [phone, setPhone] = useState('')
  const enter = (as: Role) => { signIn(as); nav(HOME[as], { replace: true }) }
  const isLogin = /^\/agent\/(welcome|login)/.test(pathname)

  // every navigation starts at the top of the new screen
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => { top.current?.closest('.overflow-y-auto')?.scrollTo(0, 0) }, [pathname])

  return (
    <PhoneFrame statusLight={pathname === '/agent/welcome'}>
      <div ref={top} className="flex min-h-full flex-col [&>*]:flex-1">{isLogin ? (
        <Routes>
          <Route path="welcome" element={<StaffWelcome onPhone={() => nav('/agent/login/phone')} onSkip={() => enter(r)} />} />
          <Route path="login/phone" element={<StaffPhone value={phone} onChange={setPhone} onBack={() => nav('/agent/welcome')} onNext={() => nav('/agent/login/sms')} />} />
          <Route path="login/sms" element={roleByPhone(phone)
            ? <SmsCode phone={phone} onBack={() => nav('/agent/login/phone')} onDone={() => enter(roleByPhone(phone)!)} />
            : <Navigate to="/agent/login/phone" replace />} />
          <Route path="*" element={<Navigate to="/agent/welcome" replace />} />
        </Routes>
      ) : !signedIn() ? <Navigate to="/agent/welcome" replace /> : (
      <div className="flex min-h-full flex-col">
        <div className="flex flex-1 flex-col [&>*]:flex-1">
          <Routes>
            {/* agent */}
            <Route index element={r === 'courier' ? <Navigate to={HOME.courier} replace /> : <RouteHome onVisit={id => nav(`/agent/visit/${id}`)} onProfile={() => nav('/agent/profile')} onBell={() => nav('/agent/notifications')} onCalendar={() => nav('/agent/calendar')} />} />
            <Route path="calendar" element={<CalendarRoute />} />
            <Route path="visit/:id" element={<VisitRoute onDone={() => nav('/agent')} />} />
            <Route path="clients" element={<Clients onOpen={id => nav(`/agent/clients/${id}`)} onAdd={() => nav('/agent/clients/new')} />} />
            <Route path="clients/new" element={<ClientNewRoute />} />
            <Route path="clients/:id" element={<ClientRoute />} />
            <Route path="clients/:id/orders" element={<ClientOrdersRoute />} />
            <Route path="new" element={<Navigate to="/agent/clients/new" replace />} />
            <Route path="plan" element={<Plan onClients={s => nav(`/agent/clients?stage=${s}`)} onRating={() => nav('/agent/plan/rating')} onHistory={() => nav('/agent/plan/history')} />} />
            <Route path="plan/history" element={<PlanHistoryRoute />} />
            <Route path="plan/rating" element={<RatingRoute />} />
            {/* courier */}
            <Route path="courier" element={<CourierHome onOpen={id => nav(`/agent/courier/${id}`)} onAccept={id => nav(`/agent/courier/${id}/handover`)} onProfile={() => nav('/agent/profile')} onBell={() => nav('/agent/notifications')} />} />
            <Route path="courier/:id" element={<DeliveryRoute />} />
            <Route path="courier/:id/items" element={<ItemsRoute />} />
            <Route path="courier/:id/handover" element={<HandoverRoute />} />
            <Route path="courier/van" element={<Soon title={L('Машина', 'Көлік', 'Van')} />} />
            <Route path="courier/cash" element={<Soon title={L('Касса смены', 'Ауысым кассасы', 'Shift cash')} />} />
            {/* both */}
            <Route path="profile" element={<AgentProfile onDetails={() => nav('/agent/profile/details')} onSignOut={() => { signOut(); setPhone(''); nav('/agent/welcome', { replace: true }) }} />} />
            <Route path="notifications" element={<StaffNotifications />} />
            <Route path="profile/details" element={<ProfileDetailsRoute />} />
            <Route path="*" element={<Navigate to={HOME[r]} replace />} />
          </Routes>
        </div>
        {showTabs && <AgentTabBar role={tabRole} active={pathname} onPick={p => nav(p)} />}
      </div>
      )}</div>
    </PhoneFrame>
  )
}

/** Phone step of the staff sign-in: only numbers with an account pass; demo numbers fill the field on tap. */
function StaffPhone({ value, onChange, onBack, onNext }: { value: string; onChange: (v: string) => void; onBack: () => void; onNext: () => void }) {
  const [err, setErr] = useState(false)
  const label: Record<Role, string> = { agent: L('агент', 'агент', 'agent'), courier: L('доставщик', 'курьер', 'courier') }
  return (
    <PhoneNumber value={value} onChange={v => { setErr(false); onChange(v) }} onBack={onBack}
      onNext={() => (roleByPhone(value) ? onNext() : setErr(true))}
      hint={<>
        {err && <p className="mt-2.5 text-[14px] text-[#FF3B30]">{L('Номер не найден. Аккаунт создаёт руководитель.', 'Нөмір табылмады. Аккаунтты басшы ашады.', 'Number not found. Your manager creates the account.')}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          {L('Демо:', 'Демо:', 'Demo:')}
          {demoPhones().map(([r, d]) => (
            <button key={r} type="button" onClick={() => { setErr(false); onChange(d) }}
              className="rounded-full bg-canvas px-3 py-1.5 font-medium text-ink hover:bg-line">{label[r]} · {fmtPhone(d)}</button>
          ))}
        </div>
      </>} />
  )
}

/** Back to where the user came from; a direct link has no history, so it goes to `fallback`. */
function useBack(fallback: string) {
  const nav = useNavigate()
  const { key } = useLocation()
  return () => (key === 'default' ? nav(fallback, { replace: true }) : nav(-1))
}

/** /agent/courier/:id. Right after a hand-over, back leads to the list, not to the order as it was before. */
function DeliveryRoute() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { state } = useLocation()
  const back = useBack('/agent/courier')
  const list = () => nav('/agent/courier')
  return <Delivery id={id} onBack={state?.finished ? list : back} onClose={list}
    onItems={() => nav(`/agent/courier/${id}/items`)} onAccept={() => nav(`/agent/courier/${id}/handover`)} />
}

/** /agent/courier/:id/items */
function ItemsRoute() {
  const { id = '' } = useParams()
  return <DeliveryItems id={id} onBack={useBack(`/agent/courier/${id}`)} />
}

/** /agent/courier/:id/handover; when finished, the order page takes its place in the history */
function HandoverRoute() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  return <Handover id={id} onBack={useBack(`/agent/courier/${id}`)} onDone={() => nav(`/agent/courier/${id}`, { replace: true, state: { finished: true } })} />
}

/** /agent/notifications (both roles) */
function StaffNotifications() {
  const nav = useNavigate()
  const rows = staffNotifs()
  return <NotificationsView rows={rows} onRead={id => readStaff([id])} onReadAll={() => readStaff(rows.map(n => n.id))} onBack={useBack(HOME[role()])} onGo={to => nav(`/agent/${to}`)} />
}

/** /agent/profile/details */
function ProfileDetailsRoute() {
  return <ProfileDetails onBack={useBack('/agent/profile')} />
}

/** /agent/plan/history */
function PlanHistoryRoute() {
  return <PlanHistory onBack={useBack('/agent/plan')} />
}

/** /agent/plan/rating */
function RatingRoute() {
  return <Rating onBack={useBack('/agent/plan')} />
}

/** /agent/calendar */
function CalendarRoute() {
  const nav = useNavigate()
  return <VisitCalendar onBack={useBack('/agent')} onVisit={id => nav(`/agent/visit/${id}`)} />
}

/** /agent/visit/:id (opened from the route or from a client card) */
function VisitRoute({ onDone }: { onDone: () => void }) {
  const { id = '' } = useParams()
  return <VisitScreen key={id} id={id} onBack={useBack('/agent')} onFinished={onDone} />
}

/** /agent/clients/:id */
function ClientRoute() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  return <ClientCard key={id} id={id} onBack={useBack('/agent/clients')} onVisit={v => nav(`/agent/visit/${v}`)} onOrders={() => nav(`/agent/clients/${id}/orders`)} />
}

/** /agent/clients/:id/orders */
function ClientOrdersRoute() {
  const { id = '' } = useParams()
  return <ClientOrders id={id} onBack={useBack(`/agent/clients/${id}`)} />
}

/** /agent/clients/new: after saving, the new client's card opens with the QR for the owner. */
function ClientNewRoute() {
  const nav = useNavigate()
  return <ClientNew onBack={useBack('/agent/clients')} onOpen={id => nav(`/agent/clients/${id}`, { replace: true })}
    onCreated={id => nav(`/agent/clients/${id}?qr=1`, { replace: true })} />
}

/** Placeholder for tabs whose screen comes in the next phases. */
function Soon({ title, onBack }: { title: string; onBack?: () => void }) {
  const { pathname } = useLocation()
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={title} onBack={onBack} />
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-10 text-center text-muted">
        <Icon name="layers" size={36} />
        <p className="text-sm">{L('Этот экран переносится следующими шагами', 'Бұл экран келесі қадамдарда көшіріледі', 'This screen is ported in the next steps')}</p>
        <code className="text-xs">{pathname}</code>
      </div>
    </div>
  )
}
