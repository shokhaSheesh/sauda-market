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
import { Picking } from './picking/Picking'
import { PickingPage } from './picking/PickingPage'
import { Loading } from './delivery/Loading'
import { LoadingPage } from './delivery/LoadingPage'
import { Vehicles } from './delivery/Vehicles'
import { VehiclePage } from './delivery/VehiclePage'

/* Admin + warehouse panel (desktop).
 *   /admin                    → the role's first page
 *   /admin/orders             list (?status=&q=&from=&to=&district=&pay=&producer=&agent=&sort=&page=)
 *   /admin/orders/:id         order
 *   /admin/orders/:id/edit    change quantities (before picking)
 *   /admin/supply             producer orders: being collected and sent
 *   /admin/supply/reserved    what clients ordered and isn't sent to producers yet
 *   /admin/supply/new/:f      the order being collected for a producer
 *   /admin/supply/:id         a sent producer order
 *   /admin/receiving          deliveries from producers
 *   /admin/receiving/:id      receiving by barcode
 *   /admin/stock              what lies in the warehouse
 *   /admin/moves              everything that came, left or changed
 *   /admin/stock/:pid         one product: move, recount, write off
 *   /admin/picking            orders to pick
 *   /admin/picking/:id        picking by barcode
 *   /admin/loading            vans and picked orders without a van
 *   /admin/loading/:id        one van: cells, sending
 *   /admin/vehicles           the list of vans
 *   /admin/vehicles/new, /:id add or edit a van */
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
          <Route path="picking" element={<Guard page="picking"><Picking /></Guard>} />
          <Route path="picking/:id" element={<Guard page="picking"><PickingPage /></Guard>} />
          <Route path="loading" element={<Guard page="loading"><Loading /></Guard>} />
          <Route path="loading/:id" element={<Guard page="loading"><LoadingPage /></Guard>} />
          <Route path="vehicles" element={<Guard page="vehicles"><Vehicles /></Guard>} />
          <Route path="vehicles/new" element={<Guard page="vehicles" edit><VehiclePage /></Guard>} />
          <Route path="vehicles/:id" element={<Guard page="vehicles" edit><VehiclePage /></Guard>} />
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
