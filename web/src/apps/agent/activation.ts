import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { ownerOf } from './clientData'

/* Shop activation by the agent's QR, shared by the agent app (shows the QR) and the shop app (scans it). */

export const qrSeed = (shopId: string) => `${ownerOf(shopId)}-${shopId}`

/** Remember whose QR is on the agent's screen, so the shop app's scanner "reads" the same shop. */
export function presentQr(shopId: string) {
  if (!SM.isLead(shopId) || SM.S.qrShop === shopId) return
  SM.S.qrShop = shopId; SM.save()
}

/** The shop the shop app finds when it scans: the last QR shown, or the demo shop. */
export const scannedShop = (): string => (SM.S.qrShop && SM.isLead(SM.S.qrShop) ? SM.S.qrShop : 's1')

/** The owner scanned the QR and activated. Ticks install + sign-in if a visit to this shop is running. */
export function activateShop(shopId: string) {
  if (!SM.isLead(shopId)) return
  const by = ownerOf(shopId), at = SM.now(), name = SM.shop(shopId).name
  SM.S.onb[shopId] = at; SM.S.onbBy[shopId] = by; SM.S.flags['e:onboard'] = Date.now(); SM.S.qrShop = null
  for (const r of SM.routeAll()) {
    const v = SM.S.visits[r.id]
    if (r.shop === shopId && v && !v.done) tickSignup(v)
  }
  SM.sdPush(SM.TL(() => L('магазин активирован по QR', 'дүкен QR арқылы белсендірілді', 'shop activated by QR') + ' · ' + SM.nm(name)))
  SM.log(SM.agent(by).name, SM.TL(() => L('активировал магазин по QR', 'дүкенді QR арқылы белсендірді', 'activated a shop by QR') + ' · ' + SM.nm(name)), 'qr')
  SM.save()
}

/** Install and sign-in are done once the shop is activated. */
export function tickSignup(v: { steps: Record<string, string> }) {
  v.steps.install = v.steps.install || SM.now()
  v.steps.login = v.steps.login || SM.now()
}
