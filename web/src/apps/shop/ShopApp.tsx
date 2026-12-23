import { useEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { PhoneFrame } from '../../shell/PhoneFrame'
import { toast } from '../../ui/Toast'
import { Icon } from '../../ui/Icon'
import { Welcome } from './login/Welcome'
import { AgentQr } from './login/AgentQr'
import { ShopFound } from './login/ShopFound'
import { PhoneNumber } from './login/PhoneNumber'
import { SmsCode } from './login/SmsCode'
import { Home, type Open } from './Home'
import { Catalog } from './Catalog'
import { Category } from './Category'
import { Search } from './Search'
import { Scan } from './Scan'
import { Product } from './Product'
import { markViewed } from './viewed'
import { Favorites } from './Favorites'
import { ReviewsScreen } from './ProductReviews'
import { Profile } from './Profile'
import { Cart } from './CartScreen'
import { Checkout } from './Checkout'
import { OrderPlaced } from './OrderPlaced'
import { Orders } from './Orders'
import { OrderDetail } from './OrderDetail'
import { Debts } from './Debts'
import { Club } from './Club'
import { Promos, PromoScreen } from './Promos'
import { promosFor } from '../../sm/promos'
import { Notifications } from './Notifications'
import { Help } from './Help'
import { Account, setMyPhone } from './Account'
import { AiOrder } from './AiOrder'
import { Staff, StaffForm } from './Staff'
import { memberById } from './team'
import { StorePoints, PointForm } from './StorePoints'
import { pointById } from './storePoint'
import { TabBar, type Tab } from './TabBar'
import { TAB_H } from './order'
import { bannersFor } from '../../sm/banners'
import { BannerGoods } from './BannerGoods'

/* URL map of the client app (mounted at /shop):
 *   /shop/welcome · /shop/login/qr · /shop/login/found · /shop/login/phone · /shop/login/sms
 *   /shop (home) · /shop/catalog · /shop/catalog/:catId · /shop/product/:id · /shop/search · /shop/scan
 *   /shop/cart · /shop/checkout · /shop/checkout/done?o=<ids>
 *   /shop/ai (floating AI button on Home + Catalog) · /shop/orders · /shop/orders/:id · /shop/debts · /shop/notif · /shop/account · /shop/account/phone(/sms) · /shop/help · /shop/staff · /shop/staff/new · /shop/staff/:id/edit · /shop/loyalty (Sauda Club) · /shop/promos · /shop/promos/:id · /shop/banner/:id · /shop/point · /shop/point/new · /shop/point/:id/edit · /shop/profile (tab) · /shop/<other> (not ported yet) */
export const TAB_PATH: Record<Tab, string> = { home: '/shop', catalog: '/shop/catalog', cart: '/shop/cart', orders: '/shop/orders', profile: '/shop/profile' }

const tabOf = (path: string): Tab => {
  const seg = path.split('/')[2] ?? ''
  if (['catalog', 'product', 'search', 'scan'].includes(seg)) return 'catalog'
  if (seg === 'cart' || seg === 'checkout') return 'cart'
  if (seg === 'orders') return seg
  if (seg === 'profile' || seg === 'favorites' || seg === 'loyalty' || seg === 'point' || seg === 'staff' || seg === 'help' || seg === 'account') return 'profile'
  return 'home'
}

/** Client (shop) app. Screens are added here as they are ported from prototype/js/shop.js. */
export function ShopApp() {
  const SM = useSM()
  const nav = useNavigate()
  const loc = useLocation()
  const [phone, setPhone] = useState('')

  /** Back: browser history when there is some inside the app, otherwise a sensible parent. */
  const back = (fallback = '/shop') => () => (loc.key !== 'default' ? nav(-1) : nav(fallback))

  const enter = (activated = false) => {
    if (activated) {
      SM.S.flags['e:act'] = Date.now(); SM.save()
      toast(L('Магазин активирован — добро пожаловать в Sauda!', 'Дүкен белсендірілді — Sauda-ға қош келдіңіз!', 'Shop activated — welcome to Sauda!'))
    }
    nav('/shop')
  }

  const open: Open = (to, p) => nav(
    to === 'category' ? `/shop/catalog/${p}` :
    to === 'product' ? `/shop/product/${p}` :
    to === 'reviews' ? `/shop/product/${p}/reviews` :
    `/shop/${to}`)

  // every navigation starts at the top of the new screen
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => { top.current?.closest('.overflow-y-auto')?.scrollTo(0, 0) }, [loc.pathname])

  const isLogin = /^\/shop\/(welcome|login)/.test(loc.pathname)
  const light = /^\/shop\/(welcome|login\/qr|scan)/.test(loc.pathname)

  const login = (
    <Routes>
      <Route path="welcome" element={<Welcome onQr={() => nav('/shop/login/qr')} onPhone={() => nav('/shop/login/phone')} onSkip={() => enter()} />} />
      <Route path="login/qr" element={<AgentQr onBack={back('/shop/welcome')} onFound={() => nav('/shop/login/found', { replace: true })} onPhone={() => nav('/shop/login/phone')} />} />
      <Route path="login/found" element={<ShopFound onBack={() => nav('/shop/welcome')} onActivate={() => enter(true)} />} />
      <Route path="login/phone" element={<PhoneNumber value={phone} onChange={setPhone} onBack={back('/shop/welcome')} onNext={() => nav('/shop/login/sms')} />} />
      <Route path="login/sms" element={<SmsCode phone={phone} onBack={back('/shop/login/phone')} onDone={() => enter()} />} />
      <Route path="*" element={<Navigate to="/shop/welcome" replace />} />
    </Routes>
  )

  const app = (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-1 flex-col [&>*]:flex-1">
        <Routes>
          <Route index element={<Home onOpen={open} />} />
          <Route path="catalog" element={<Catalog onOpen={open} />} />
          <Route path="catalog/:catId" element={<CategoryRoute onBack={back('/shop/catalog')} onOpen={open} />} />
          <Route path="product/:id/reviews" element={<ReviewsRoute onBack={back('/shop/catalog')} />} />
          <Route path="favorites" element={<Favorites onBack={back('/shop/profile')} onOpen={open} />} />
          <Route path="product/:id" element={<ProductRoute onBack={back('/shop/catalog')} onOpen={open} />} />
          <Route path="scan" element={<Scan onClose={back('/shop/catalog')} onOpen={open} />} />
          <Route path="search" element={<Search onBack={back('/shop/catalog')} onOpen={open} />} />
          <Route path="cart" element={<Cart onOpen={open} onCheckout={() => nav('/shop/checkout')} />} />
          <Route path="checkout" element={<Checkout onBack={back('/shop/cart')} onAddPoint={() => nav('/shop/point/new')} onDone={ids => nav(`/shop/checkout/done?o=${ids.join(',')}`, { replace: true })} />} />
          <Route path="checkout/done" element={<OrderPlaced onTrack={id => nav(`/shop/orders/${id}`)} onShop={() => nav('/shop/catalog')} />} />
          <Route path="orders" element={<Orders onOpen={open} />} />
          <Route path="orders/:id" element={<OrderRoute onBack={back('/shop/orders')} onCart={() => nav('/shop/cart')} onOpen={pid => open('product', pid)} />} />
          <Route path="debts" element={<Debts onBack={back('/shop')} onOrder={id => nav(`/shop/orders/${id}`)} />} />
          <Route path="point" element={<StorePoints onBack={back('/shop/profile')} onAdd={() => nav('/shop/point/new')} onEdit={id => nav(`/shop/point/${id}/edit`)} />} />
          <Route path="point/new" element={<PointForm onBack={back('/shop/point')} onDone={() => nav(-1)} />} />
          <Route path="point/:id/edit" element={<PointEditRoute onBack={back('/shop/point')} onDone={() => nav(-1)} />} />
          <Route path="staff" element={<Staff onBack={back('/shop/profile')} onAdd={() => nav('/shop/staff/new')} onEdit={id => nav(`/shop/staff/${id}/edit`)} />} />
          <Route path="staff/new" element={<StaffForm onBack={back('/shop/staff')} onDone={() => nav(-1)} />} />
          <Route path="staff/:id/edit" element={<StaffEditRoute onBack={back('/shop/staff')} onDone={() => nav(-1)} />} />
          <Route path="account" element={<Account onBack={back('/shop/profile')} onPhone={() => nav('/shop/account/phone')} />} />
          <Route path="account/phone" element={<ChangePhone onBack={back('/shop/account')} onNext={d => nav(`/shop/account/phone/sms?n=${d}`)} />} />
          <Route path="account/phone/sms" element={<ChangePhoneSms onBack={back('/shop/account/phone')} onDone={() => nav(-2)} />} />
          <Route path="help" element={<Help onBack={back('/shop/profile')} />} />
          <Route path="ai" element={<AiOrder onBack={back('/shop')} onGo={to => nav(`/shop/${to}`)} />} />
          <Route path="notif" element={<Notifications onBack={back('/shop')} onGo={to => nav(`/shop/${to}`)} />} />
          <Route path="promos" element={<Promos onBack={back('/shop')} onOpen={open} />} />
          <Route path="promos/:id" element={<PromoRoute onBack={back('/shop/promos')} onOpen={open} />} />
          <Route path="banner/:id" element={<BannerRoute onBack={back('/shop')} onOpen={open} />} />
          <Route path="loyalty" element={<Club onBack={back('/shop/profile')} />} />
          <Route path="profile" element={<Profile onOpen={open} onSignOut={() => nav('/shop/welcome')} />} />
          <Route path="*" element={<NotPorted onBack={back()} />} />
        </Routes>
      </div>
      {/^\/shop\/?(catalog)?$/.test(loc.pathname) && <AiFab onClick={() => nav('/shop/ai')} />}
      {!/^\/shop\/(scan|product\/|promos|banner|checkout|orders\/|debts|point|notif|staff|help|ai|account)/.test(loc.pathname) && <TabBar active={tabOf(loc.pathname)} onPick={t => nav(TAB_PATH[t])} />}
    </div>
  )

  return (
    <PhoneFrame statusLight={light}>
      {/* flex column whose direct child (the routed screen) stretches to the full phone height */}
      <div ref={top} className="flex min-h-full flex-col [&>*]:flex-1">{isLogin ? login : app}</div>
    </PhoneFrame>
  )
}

function CategoryRoute({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  const { catId = 'drinks' } = useParams()
  return <Category key={catId} catId={catId} onBack={onBack} onOpen={onOpen} />
}

function ProductRoute({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  const { id = '' } = useParams()
  useEffect(() => { if (id) markViewed(id) }, [id])
  return <Product key={id} id={id} onBack={onBack} onOpen={onOpen} />
}

/** A banner that is no longer shown sends home. */
function BannerRoute({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  const { id } = useParams(), b = bannersFor().find(x => x.id === id)
  return b ? <BannerGoods b={b} onBack={onBack} onOpen={onOpen} /> : <Navigate to="/shop" replace />
}

/** An ended or switched-off promotion sends to the list. */
function PromoRoute({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  const { id = '' } = useParams(), pr = promosFor().find(x => x.id === id)
  return pr ? <PromoScreen pr={pr} onBack={onBack} onOpen={onOpen} /> : <Navigate to="/shop/promos" replace />
}

function PointEditRoute({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { id = '' } = useParams()
  return pointById(id) ? <PointForm key={id} id={id} onBack={onBack} onDone={onDone} /> : <Navigate to="/shop/point" replace />
}

function StaffEditRoute({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { id = '' } = useParams()
  return memberById(id) ? <StaffForm key={id} id={id} onBack={onBack} onDone={onDone} /> : <Navigate to="/shop/staff" replace />
}

function ChangePhone({ onBack, onNext }: { onBack: () => void; onNext: (digits: string) => void }) {
  const [v, setV] = useState('')
  return <PhoneNumber value={v} onChange={setV} onBack={onBack} onNext={() => onNext(v)} title={L('Новый номер', 'Жаңа нөмір', 'New number')} />
}

function ChangePhoneSms({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const n = new URLSearchParams(useLocation().search).get('n') ?? ''
  if (n.length !== 10) return <Navigate to="/shop/account/phone" replace />
  return <SmsCode phone={n} onBack={onBack} cta={L('Подтвердить', 'Растау', 'Confirm')}
    onDone={() => { setMyPhone(n); toast(L('Номер обновлён', 'Нөмір жаңартылды', 'Number updated')); onDone() }} />
}

function OrderRoute({ onBack, onCart, onOpen }: { onBack: () => void; onCart: () => void; onOpen: (pid: string) => void }) {
  const SM = useSM()
  const { id = '' } = useParams()
  return SM.order(id) ? <OrderDetail id={id} onBack={onBack} onCart={onCart} onOpen={onOpen} /> : <Navigate to="/shop/orders" replace />
}

function ReviewsRoute({ onBack }: { onBack: () => void }) {
  const SM = useSM()
  const { id = '' } = useParams()
  const p = SM.prod(id)
  return p ? <ReviewsScreen p={p} onBack={onBack} /> : <Navigate to="/shop/catalog" replace />
}

/** AI ordering lives here now (not in the tab bar): a floating pill above the tab bar on Home and Catalog. */
function AiFab({ onClick }: { onClick: () => void }) {
  return (
    <div className="pointer-events-none sticky z-30 h-0" style={{ bottom: TAB_H + 14 }}>
      <button type="button" onClick={onClick}
        className="pointer-events-auto absolute bottom-0 right-4 flex h-12 items-center gap-2 rounded-full bg-gradient-to-br from-[#3B7BFF] to-[#1D4ED8] pl-3.5 pr-4 text-[14px] font-semibold text-white shadow-[0_8px_24px_rgba(29,91,232,.38)] transition-transform hover:scale-[1.03] active:scale-95">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M10 3.5c.5 3.6 2.4 5.5 6 6-3.6.5-5.5 2.4-6 6-.5-3.6-2.4-5.5-6-6 3.6-.5 5.5-2.4 6-6Z" /><path d="M18 13.5c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3Z" opacity=".75" /></svg>
        {L('ИИ-заказ', 'ЖИ-тапсырыс', 'AI order')}
      </button>
    </div>
  )
}

/** Placeholder for screens that are not ported to React yet (shows the path). */
function NotPorted({ onBack }: { onBack: () => void }) {
  const { pathname } = useLocation()
  const isTab = ['/shop/cart', '/shop/orders'].includes(pathname)
  return (
    <div className="flex h-full min-h-[600px] flex-col items-center justify-center gap-3 px-10 pt-[54px] text-center text-muted">
      <Icon name="layers" size={36} />
      <p className="text-sm">{L('Этот экран переносится следующими шагами', 'Бұл экран келесі қадамдарда көшіріледі', 'This screen is ported in the next steps')}</p>
      <code className="text-xs">{pathname}</code>
      {!isTab && <button onClick={onBack} className="text-sm font-semibold text-brand">{L('Назад', 'Артқа', 'Back')}</button>}
    </div>
  )
}
