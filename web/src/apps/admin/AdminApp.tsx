import type { ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import type { Act } from '../../sm/roles'
import { can, canSee, homePath, signedIn, type PageId } from './access'
import { Login } from './Login'
import { Sidebar } from './ui/Sidebar'
import { Orders } from './orders/Orders'
import { OrderPage } from './orders/OrderPage'
import { OrderEdit } from './orders/OrderEdit'
import { Supply } from './supply/Supply'
import { Reserved } from './supply/Reserved'
import { DraftPage, SupplyPage } from './supply/SupplyPage'
import { Receiving } from './receiving/Receiving'
import { ReceivingPage } from './receiving/ReceivingPage'
import { Moves } from './stock/Moves'
import { Stock } from './stock/Stock'
import { StockPage } from './stock/StockPage'
import { Inventories } from './stock/Inventories'
import { InventoryNew } from './stock/InventoryNew'
import { InventoryPage } from './stock/InventoryPage'
import { Corrections } from './stock/Corrections'
import { CorrectionNew } from './stock/CorrectionNew'
import { CorrectionPage } from './stock/CorrectionPage'
import { Warehouses } from './warehouses/Warehouses'
import { WarehousePage } from './warehouses/WarehousePage'
import { Picking } from './picking/Picking'
import { PickingPage } from './picking/PickingPage'
import { Loading } from './delivery/Loading'
import { LoadingPage } from './delivery/LoadingPage'
import { Vehicles } from './delivery/Vehicles'
import { VehiclePage } from './delivery/VehiclePage'
import { Deliveries } from './delivery/Deliveries'
import { RoutePage } from './delivery/RoutePage'
import { Couriers } from './delivery/Couriers'
import { CourierPage } from './delivery/CourierPage'
import { Returns } from './returns/Returns'
import { ReturnPage } from './returns/ReturnPage'
import { ReturnItems } from './returns/ReturnItems'
import { Clients } from './clients/Clients'
import { ClientPage } from './clients/ClientPage'
import { Agents } from './agents/Agents'
import { AgentPage } from './agents/AgentPage'
import { Visits } from './agents/Visits'
import { VisitWeek } from './agents/VisitWeek'
import { VisitPage } from './agents/VisitPage'
import { Plans } from './agents/Plans'
import { Products } from './catalog/Products'
import { ProductPage } from './catalog/ProductPage'
import { ImportPage } from './catalog/ImportPage'
import { Brands, Categories } from './catalog/Categories'
import { ProducerPage, Producers } from './catalog/Producers'
import { Promos } from './promos/Promos'
import { PromoPage } from './promos/PromoPage'
import { Levels } from './loyalty/Levels'
import { Missions } from './loyalty/Missions'
import { CashbackHistory } from './loyalty/CashbackHistory'
import { Banners } from './banners/Banners'
import { BannerPage } from './banners/BannerPage'
import { Raffles } from './raffles/Raffles'
import { RafflePage } from './raffles/RafflePage'
import { Analytics } from './analytics/Analytics'
import { Overview } from './overview/Overview'
import { Reviews } from './reviews/Reviews'
import { Invoices } from './finance/Invoices'
import { InvoicePage } from './finance/InvoicePage'
import { Settlements } from './finance/Settlements'
import { SettlementPage } from './finance/SettlementPage'
import { Cash } from './cash/Cash'
import { CashHistory } from './cash/CashHistory'
import { CashPage } from './cash/CashPage'
import { StaffList } from './staff/StaffList'
import { RoleList } from './roles/RoleList'
import { RolePage } from './roles/RolePage'
import { StaffPage } from './staff/StaffPage'
import { Directories } from './directories/Directories'
import { DirectoryPage } from './directories/DirectoryPage'
import { SettingsPage } from './settings/SettingsPage'

/* Admin + warehouse panel (desktop).
 *   /admin                    → the role's first page
 *   /admin/login              login and password; everything else needs it
 *   /admin/overview           sales for a period, orders by step, what needs attention
 *   /admin/analytics          ?tab= sales, products, clients, agents, areas
 *   /admin/reviews            product reviews: publish, hide
 *   /admin/invoices, /:id     client invoices: payments, reminders
 *   /admin/settlements, /:id  producers' cashback by month («d1_2026-11»), their payments
 *   /admin/orders             list (?status=&q=&from=&to=&district=&pay=&producer=&agent=&sort=&page=)
 *   /admin/orders/:id         order
 *   /admin/orders/:id/edit    change quantities (before picking)
 *   /admin/supply             producer orders: being collected and sent
 *   /admin/supply/reserved    what clients ordered and isn't sent to producers yet
 *   /admin/supply/new/:f?wh=  the order being collected for a producer
 *   /admin/supply/:id         a sent producer order
 *   /admin/receiving          deliveries from producers
 *   /admin/receiving/:id      receiving by barcode
 *   /admin/stock              what lies in the warehouse
 *   /admin/moves              everything that came, left or changed
 *   /admin/stock/:pid?wh=     one product in one warehouse: move, write off
 *   /admin/inventory, /new, /:id  counting the cells: all, by category or brand
 *   /admin/corrections, /new, /:id  setting the right quantity by hand, with a reason
 *   /admin/warehouses, /new, /:id  warehouses: address, districts, racks
 *   /admin/picking            orders to pick
 *   /admin/picking/:id        picking by barcode
 *   /admin/loading            vans and picked orders without a van
 *   /admin/loading/:id        one van: cells, sending
 *   /admin/vehicles           the list of vans
 *   /admin/vehicles/new, /:id add or edit a van
 *   /admin/deliveries, /:id   couriers' day; one courier's route
 *   /admin/couriers, /new, /:id  courier accounts
 *   /admin/clients, /:id?tab=  shops: details, orders, cashback, invoices, visits
 *   /admin/agents, /new, /:id?tab=  agents: account, clients, visits, results by month
 *   /admin/visits, /week, /:id  agents' visits: list, week board, one visit
 *   /admin/plans?ym=          connection plan, bonus and payout by month
 *   /admin/returns, /:id      goods clients gave back; counting them
 *   /admin/returns/items      every returned product and its status
 *   /admin/products, /new, /:id  the catalogue; a card with all its variations (?step=)
 *   /admin/products/import    products from an Excel file
 *   /admin/categories, /brands  categories (order, warehouse zone); brands and their producers
 *   /admin/producers, /new, /:id  producers: contacts, cashback, cutoff
 *   /admin/promos, /new, /:id  promotions: what, for whom, when; results
 *   /admin/loyalty            client tiers and cashback rules
 *   /admin/loyalty/missions, /history  missions and their rewards; cashback of all clients
 *   /admin/banners, /new, /:id  banners of the client's home page
 *   /admin/raffles, /new, /:id  prize draws for points: tickets, winners
 *   /admin/cash, /:id         couriers' cash today; accepting it
 *   /admin/cash/history       past days
 *   /admin/staff, /new, /:id  people of the panel; agents and couriers open their own pages
 *   /admin/roles, /new, /:id  roles: view, create, edit, delete on every page
 *   /admin/directories, /:key option lists of all the apps
 *   /admin/settings           minimum order, delivery days, payment methods, limits, company details */
export function AdminApp() {
  useSM()
  const { pathname, search } = useLocation()
  if (pathname === '/admin/login') return <Login />
  if (!signedIn()) return <Navigate to="/admin/login" replace state={{ from: pathname + search }} />
  return (
    <div className="flex min-w-[1160px] flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col bg-canvas">
        <Routes>
          <Route path="analytics" element={<Guard page="analytics"><Analytics /></Guard>} />
          <Route path="overview" element={<Guard page="overview"><Overview /></Guard>} />
          <Route path="reviews" element={<Guard page="reviews"><Reviews /></Guard>} />
          <Route path="invoices" element={<Guard page="invoices"><Invoices /></Guard>} />
          <Route path="invoices/:id" element={<Guard page="invoices"><InvoicePage /></Guard>} />
          <Route path="settlements" element={<Guard page="settlements"><Settlements /></Guard>} />
          <Route path="settlements/:id" element={<Guard page="settlements"><SettlementPage /></Guard>} />
          <Route path="orders" element={<Guard page="orders"><Orders /></Guard>} />
          <Route path="orders/:id" element={<Guard page="orders"><OrderPage /></Guard>} />
          <Route path="orders/:id/edit" element={<Guard page="orders" need="edit"><OrderEdit /></Guard>} />
          <Route path="supply" element={<Guard page="supply"><Supply /></Guard>} />
          <Route path="supply/reserved" element={<Guard page="supply"><Reserved /></Guard>} />
          <Route path="supply/new/:f" element={<Guard page="supply"><DraftPage /></Guard>} />
          <Route path="supply/:id" element={<Guard page="supply"><SupplyPage /></Guard>} />
          <Route path="receiving" element={<Guard page="receiving"><Receiving /></Guard>} />
          <Route path="receiving/:id" element={<Guard page="receiving"><ReceivingPage /></Guard>} />
          <Route path="stock" element={<Guard page="stock"><Stock /></Guard>} />
          <Route path="moves" element={<Guard page="moves"><Moves /></Guard>} />
          <Route path="stock/:pid" element={<Guard page="stock"><StockPage /></Guard>} />
          <Route path="inventory" element={<Guard page="inventory"><Inventories /></Guard>} />
          <Route path="inventory/new" element={<Guard page="inventory" need="create"><InventoryNew /></Guard>} />
          <Route path="inventory/:id" element={<Guard page="inventory"><InventoryPage /></Guard>} />
          <Route path="corrections" element={<Guard page="corrections"><Corrections /></Guard>} />
          <Route path="corrections/new" element={<Guard page="corrections" need="create"><CorrectionNew /></Guard>} />
          <Route path="corrections/:id" element={<Guard page="corrections"><CorrectionPage /></Guard>} />
          <Route path="warehouses" element={<Guard page="warehouses"><Warehouses /></Guard>} />
          <Route path="warehouses/new" element={<Guard page="warehouses" need="create"><WarehousePage /></Guard>} />
          <Route path="warehouses/:id" element={<Guard page="warehouses"><WarehousePage /></Guard>} />
          <Route path="picking" element={<Guard page="picking"><Picking /></Guard>} />
          <Route path="picking/:id" element={<Guard page="picking"><PickingPage /></Guard>} />
          <Route path="loading" element={<Guard page="loading"><Loading /></Guard>} />
          <Route path="loading/:id" element={<Guard page="loading"><LoadingPage /></Guard>} />
          <Route path="vehicles" element={<Guard page="vehicles"><Vehicles /></Guard>} />
          <Route path="vehicles/new" element={<Guard page="vehicles" need="create"><VehiclePage /></Guard>} />
          <Route path="vehicles/:id" element={<Guard page="vehicles"><VehiclePage /></Guard>} />
          <Route path="deliveries" element={<Guard page="deliveries"><Deliveries /></Guard>} />
          <Route path="deliveries/:id" element={<Guard page="deliveries"><RoutePage /></Guard>} />
          <Route path="couriers" element={<Guard page="couriers"><Couriers /></Guard>} />
          <Route path="couriers/new" element={<Guard page="couriers" need="create"><CourierPage /></Guard>} />
          <Route path="couriers/:id" element={<Guard page="couriers"><CourierPage /></Guard>} />
          <Route path="returns" element={<Guard page="returns"><Returns /></Guard>} />
          <Route path="returns/items" element={<Guard page="returns"><ReturnItems /></Guard>} />
          <Route path="clients" element={<Guard page="clients"><Clients /></Guard>} />
          <Route path="clients/:id" element={<Guard page="clients"><ClientPage /></Guard>} />
          <Route path="agents" element={<Guard page="agents"><Agents /></Guard>} />
          <Route path="agents/new" element={<Guard page="agents" need="create"><AgentPage /></Guard>} />
          <Route path="agents/:id" element={<Guard page="agents"><AgentPage /></Guard>} />
          <Route path="visits" element={<Guard page="visits"><Visits /></Guard>} />
          <Route path="visits/week" element={<Guard page="visits"><VisitWeek /></Guard>} />
          <Route path="visits/:id" element={<Guard page="visits"><VisitPage /></Guard>} />
          <Route path="plans" element={<Guard page="plans"><Plans /></Guard>} />
          <Route path="returns/:id" element={<Guard page="returns"><ReturnPage /></Guard>} />
          <Route path="products" element={<Guard page="products"><Products /></Guard>} />
          <Route path="products/new" element={<Guard page="products" need="create"><ProductPage /></Guard>} />
          <Route path="products/import" element={<Guard page="products" need="create"><ImportPage /></Guard>} />
          <Route path="products/:id" element={<Guard page="products"><ProductPage /></Guard>} />
          <Route path="categories" element={<Guard page="categories"><Categories /></Guard>} />
          <Route path="categories/brands" element={<Guard page="categories"><Brands /></Guard>} />
          <Route path="promos" element={<Guard page="promos"><Promos /></Guard>} />
          <Route path="promos/new" element={<Guard page="promos" need="create"><PromoPage /></Guard>} />
          <Route path="promos/:id" element={<Guard page="promos"><PromoPage /></Guard>} />
          <Route path="loyalty" element={<Guard page="loyalty"><Levels /></Guard>} />
          <Route path="loyalty/missions" element={<Guard page="loyalty"><Missions /></Guard>} />
          <Route path="loyalty/history" element={<Guard page="loyalty"><CashbackHistory /></Guard>} />
          <Route path="banners" element={<Guard page="banners"><Banners /></Guard>} />
          <Route path="banners/new" element={<Guard page="banners" need="create"><BannerPage /></Guard>} />
          <Route path="banners/:id" element={<Guard page="banners"><BannerPage /></Guard>} />
          <Route path="raffles" element={<Guard page="raffles"><Raffles /></Guard>} />
          <Route path="raffles/new" element={<Guard page="raffles" need="create"><RafflePage /></Guard>} />
          <Route path="raffles/:id" element={<Guard page="raffles"><RafflePage /></Guard>} />
          <Route path="producers" element={<Guard page="producers"><Producers /></Guard>} />
          <Route path="producers/new" element={<Guard page="producers" need="create"><ProducerPage /></Guard>} />
          <Route path="producers/:id" element={<Guard page="producers"><ProducerPage /></Guard>} />
          <Route path="cash" element={<Guard page="cash"><Cash /></Guard>} />
          <Route path="cash/history" element={<Guard page="cash"><CashHistory /></Guard>} />
          <Route path="cash/:id" element={<Guard page="cash"><CashPage /></Guard>} />
          <Route path="staff" element={<Guard page="staff"><StaffList /></Guard>} />
          <Route path="staff/roles" element={<Navigate to="/admin/roles" replace />} />
          <Route path="roles" element={<Guard page="roles"><RoleList /></Guard>} />
          <Route path="roles/new" element={<Guard page="roles" need="create"><RolePage /></Guard>} />
          <Route path="roles/:id" element={<Guard page="roles"><RolePage /></Guard>} />
          <Route path="staff/new" element={<Guard page="staff" need="create"><StaffPage /></Guard>} />
          <Route path="staff/:id" element={<Guard page="staff"><StaffPage /></Guard>} />
          <Route path="directories" element={<Guard page="directories"><Directories /></Guard>} />
          <Route path="directories/:key" element={<Guard page="directories"><DirectoryPage /></Guard>} />
          <Route path="settings" element={<Guard page="settings"><SettingsPage /></Guard>} />
          <Route path="*" element={<Navigate to={homePath()} replace />} />
        </Routes>
      </div>
    </div>
  )
}

/** A page the person has no right to: says so instead of opening it. */
function Guard({ page, need = 'view', children }: { page: PageId; need?: Act; children: ReactNode }) {
  if (canSee(page) && can(page, need)) return children
  return (
    <div className="grid flex-1 place-items-center p-8 text-center">
      <div>
        <h1 className="text-[20px] font-bold tracking-[-0.3px]">{L('Нет доступа', 'Қолжетімділік жоқ', 'No access')}</h1>
        <p className="mb-5 mt-1 text-[14px] text-muted">{L('Доступ к разделу даёт админ.', 'Бөлімге қолжетімділікті әкімші береді.', 'The admin gives access to this section.')}</p>
        <Link to={homePath()} className="inline-flex h-10 items-center rounded-[10px] bg-brand px-4 text-[14px] font-semibold text-white hover:bg-brand-600">{L('На главную', 'Басты бетке', 'To the first page')}</Link>
      </div>
    </div>
  )
}
