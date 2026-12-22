import { SM } from '../../sm'

/** A representative product photo per category */
const CATP: Record<string, string> = { drinks: 'p01', water: 'p08', dairy: 'p11', snacks: 'p16', tea: 'p20', grocery: 'p24', chem: 'p30', frozen: 'p26' }
export const catProduct = (catId: string) => {
  const own = SM.prod(CATP[catId]), ok = (x: any) => x?.cat === catId && !SM.hiddenBy(x)
  return ok(own) ? own : SM.D.products.find(ok)
}
/** Categories the client sees: switched on and with products on sale. */
export const liveCats = (): any[] => SM.D.cats.filter((c: any) => catProduct(c.id))

/** All orderable products (agent-added live ones first, as in the prototype) */
export const allProducts = (): any[] =>
  (SM.S.products || []).filter((p: any) => p.offers && SM.isLive(p)).concat(SM.D.products).filter((p: any) => SM.inStock(p))
