import { SM } from '../../sm'

/** A representative product photo per category */
const CATP: Record<string, string> = { drinks: 'p01', water: 'p08', dairy: 'p11', snacks: 'p16', tea: 'p20', grocery: 'p24', chem: 'p30', frozen: 'p26' }
export const catProduct = (catId: string) => SM.prod(CATP[catId]) || SM.D.products.find((x: any) => x.cat === catId)

/** All orderable products (agent-added live ones first, as in the prototype) */
export const allProducts = (): any[] =>
  (SM.S.products || []).filter((p: any) => p.offers && SM.isLive(p)).concat(SM.D.products).filter((p: any) => SM.inStock(p))
