import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { useSM } from '../../sm/useSM'
import { adminRole, canEdit, canSee, homePath, ROLES, roleName, setAdminRole, type PageId } from './access'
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
import { Cash } from './cash/Cash'
import { CashHistory } from './cash/CashHistory'
import { CashPage } from './cash/CashPage'

/* Admin + warehouse panel (desktop).
 *   /admin                    → the role's first page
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
 *   /admin/cash, /:id         couriers' cash today; accepting it
 *   /admin/cash/history       past days */
export function AdminApp() {
  useSM()
  return (
    <div className="flex min-w-[1160px] flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col bg-canvas">
        <RoleSwitch />
        <Routes>
          <Route path="orders" element={<Guard page="orders"><Orders /></Guard>} />
          <Route path="orders/:id" element={<Guard page="orders"><OrderPage /></Guard>} />
          <Route path="orders/:id/edit" element={<Guard page="orders" edit><OrderEdit /></Guard>} />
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
          <Route path="inventory/new" element={<Guard page="inventory" edit><InventoryNew /></Guard>} />
          <Route path="inventory/:id" element={<Guard page="inventory"><InventoryPage /></Guard>} />
          <Route path="corrections" element={<Guard page="corrections"><Corrections /></Guard>} />
          <Route path="corrections/new" element={<Guard page="corrections" edit><CorrectionNew /></Guard>} />
          <Route path="corrections/:id" element={<Guard page="corrections"><CorrectionPage /></Guard>} />
          <Route path="warehouses" element={<Guard page="warehouses"><Warehouses /></Guard>} />
          <Route path="warehouses/new" element={<Guard page="warehouses" edit><WarehousePage /></Guard>} />
          <Route path="warehouses/:id" element={<Guard page="warehouses"><WarehousePage /></Guard>} />
          <Route path="picking" element={<Guard page="picking"><Picking /></Guard>} />
          <Route path="picking/:id" element={<Guard page="picking"><PickingPage /></Guard>} />
          <Route path="loading" element={<Guard page="loading"><Loading /></Guard>} />
          <Route path="loading/:id" element={<Guard page="loading"><LoadingPage /></Guard>} />
          <Route path="vehicles" element={<Guard page="vehicles"><Vehicles /></Guard>} />
          <Route path="vehicles/new" element={<Guard page="vehicles" edit><VehiclePage /></Guard>} />
          <Route path="vehicles/:id" element={<Guard page="vehicles" edit><VehiclePage /></Guard>} />
          <Route path="deliveries" element={<Guard page="deliveries"><Deliveries /></Guard>} />
          <Route path="deliveries/:id" element={<Guard page="deliveries"><RoutePage /></Guard>} />
          <Route path="couriers" element={<Guard page="couriers"><Couriers /></Guard>} />
          <Route path="couriers/new" element={<Guard page="couriers" edit><CourierPage /></Guard>} />
          <Route path="couriers/:id" element={<Guard page="couriers" edit><CourierPage /></Guard>} />
          <Route path="returns" element={<Guard page="returns"><Returns /></Guard>} />
          <Route path="returns/items" element={<Guard page="returns"><ReturnItems /></Guard>} />
          <Route path="clients" element={<Guard page="clients"><Clients /></Guard>} />
          <Route path="clients/:id" element={<Guard page="clients"><ClientPage /></Guard>} />
          <Route path="agents" element={<Guard page="agents"><Agents /></Guard>} />
          <Route path="agents/new" element={<Guard page="agents" edit><AgentPage /></Guard>} />
          <Route path="agents/:id" element={<Guard page="agents" edit><AgentPage /></Guard>} />
          <Route path="visits" element={<Guard page="visits"><Visits /></Guard>} />
          <Route path="visits/week" element={<Guard page="visits"><VisitWeek /></Guard>} />
          <Route path="visits/:id" element={<Guard page="visits"><VisitPage /></Guard>} />
          <Route path="plans" element={<Guard page="plans"><Plans /></Guard>} />
          <Route path="returns/:id" element={<Guard page="returns"><ReturnPage /></Guard>} />
          <Route path="products" element={<Guard page="products"><Products /></Guard>} />
          <Route path="products/new" element={<Guard page="products" edit><ProductPage /></Guard>} />
          <Route path="products/import" element={<Guard page="products" edit><ImportPage /></Guard>} />
          <Route path="products/:id" element={<Guard page="products"><ProductPage /></Guard>} />
          <Route path="categories" element={<Guard page="categories"><Categories /></Guard>} />
          <Route path="categories/brands" element={<Guard page="categories"><Brands /></Guard>} />
          <Route path="promos" element={<Guard page="promos"><Promos /></Guard>} />
          <Route path="promos/new" element={<Guard page="promos" edit><PromoPage /></Guard>} />
          <Route path="promos/:id" element={<Guard page="promos"><PromoPage /></Guard>} />
          <Route path="producers" element={<Guard page="producers"><Producers /></Guard>} />
          <Route path="producers/new" element={<Guard page="producers" edit><ProducerPage /></Guard>} />
          <Route path="producers/:id" element={<Guard page="producers"><ProducerPage /></Guard>} />
          <Route path="cash" element={<Guard page="cash"><Cash /></Guard>} />
          <Route path="cash/history" element={<Guard page="cash"><CashHistory /></Guard>} />
          <Route path="cash/:id" element={<Guard page="cash"><CashPage /></Guard>} />
          <Route path="*" element={<Navigate to={homePath()} replace />} />
        </Routes>
      </div>
    </div>
  )
}

/** Sends the role to its first page if it has no access to this one. */
function Guard({ page, edit, children }: { page: PageId; edit?: boolean; children: ReactNode }) {
  return (edit ? canEdit(page) : canSee(page)) ? children : <Navigate to={homePath()} replace />
}

/** Demo only: in real life the account decides the role. */
function RoleSwitch() {
  const cur = adminRole()
  return (
    <div className="flex justify-center px-8 pt-4">
      <div className="flex rounded-[10px] bg-black/5 p-0.5">
        {ROLES.map(r => (
          <button key={r} type="button" aria-pressed={cur === r} onClick={() => setAdminRole(r)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ${cur === r ? 'bg-white shadow-sm' : 'text-ink/70 hover:text-ink'}`}>{roleName(r)}</button>
        ))}
      </div>
    </div>
  )
}
