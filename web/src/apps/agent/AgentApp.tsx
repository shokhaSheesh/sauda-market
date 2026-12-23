import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { useSM } from '../../sm/useSM'
import { PhoneFrame } from '../../shell/PhoneFrame'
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
import { Van } from './Van'
import { Cash } from './Cash'
import { CashHistory } from './CashHistory'
import { Handover } from './Handover'
import { ClientNew } from './ClientNew'
import { VisitCalendar } from './VisitCalendar'
import { HOME, role, signedIn, signIn, signOut, skipSignIn, type Role } from './role'
import { StaffLogin } from './login/StaffLogin'
import { StaffWelcome } from './login/StaffWelcome'

/* URL map of the agent + courier app (mounted at /agent). One app, the role picks the workspace:
 *   sign-in: /agent/welcome · /agent/login (login and password; no sign-up, the account decides the role)
 *   agent:   /agent (route) · /agent/clients · /agent/plan · /agent/plan/rating · /agent/plan/history
 *   courier: /agent/courier (deliveries) · /agent/courier/van · /agent/courier/cash · /agent/courier/cash/history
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

  const enter = (login: string, pass: string) => {
    const as = signIn(login, pass)
    if (as === 'wrong' || as === 'off') return as
    nav(HOME[as], { replace: true })
    return ''
  }
  const isLogin = /^\/agent\/(welcome|login)/.test(pathname)

  // every navigation starts at the top of the new screen
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => { top.current?.closest('.overflow-y-auto')?.scrollTo(0, 0) }, [pathname])

  return (
    <PhoneFrame statusLight={pathname === '/agent/welcome'}>
      <div ref={top} className="flex min-h-full flex-col [&>*]:flex-1">{isLogin ? (
        <Routes>
          <Route path="welcome" element={<StaffWelcome onLogin={() => nav('/agent/login')} onSkip={() => { skipSignIn(); nav(HOME[r], { replace: true }) }} />} />
          <Route path="login" element={<StaffLogin onBack={() => nav('/agent/welcome')} onSubmit={enter} />} />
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
            <Route path="courier" element={<CourierHome onVan={() => nav('/agent/courier/van')} onCash={() => nav('/agent/courier/cash')} onOpen={id => nav(`/agent/courier/${id}`)} onAccept={id => nav(`/agent/courier/${id}/handover`)} onProfile={() => nav('/agent/profile')} onBell={() => nav('/agent/notifications')} />} />
            <Route path="courier/:id" element={<DeliveryRoute />} />
            <Route path="courier/:id/items" element={<ItemsRoute />} />
            <Route path="courier/:id/handover" element={<HandoverRoute />} />
            <Route path="courier/van" element={<Van onOpen={id => nav(`/agent/courier/${id}`)} />} />
            <Route path="courier/cash" element={<Cash onOpen={id => nav(`/agent/courier/${id}`)} onHistory={() => nav('/agent/courier/cash/history')} />} />
            <Route path="courier/cash/history" element={<CashHistoryRoute />} />
            {/* both */}
            <Route path="profile" element={<AgentProfile onDetails={() => nav('/agent/profile/details')} onSignOut={() => { signOut(); nav('/agent/welcome', { replace: true }) }} />} />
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

/** /agent/courier/cash/history */
function CashHistoryRoute() {
  return <CashHistory onBack={useBack('/agent/courier/cash')} />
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
