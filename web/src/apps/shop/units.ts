import { SM } from '../../sm'

const RU: Record<string, [string, string, string]> = {
  case: ['блок', 'блока', 'блоков'], bag: ['мешок', 'мешка', 'мешков'],
}
const EN: Record<string, [string, string]> = { case: ['case', 'cases'], box: ['box', 'boxes'], bag: ['bag', 'bags'] }

/** "2 блока", "5 блоков", "1 case" — unit with a correct plural (falls back to the short unit name). */
export function unitN(u: string, n: number): string {
  const own = SM.S.dirs.units?.some((x: any) => x.id === u && x.n.ru !== SM.D.units[u]?.ru) // renamed in the admin panel
  if (!own && SM.lang === 'ru' && RU[u]) {
    const a = n % 10, b = n % 100
    return `${SM.num(n)} ${RU[u][a === 1 && b !== 11 ? 0 : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 1 : 2]}`
  }
  if (!own && SM.lang === 'en' && EN[u]) return `${SM.num(n)} ${EN[u][n === 1 ? 0 : 1]}`
  return `${SM.num(n)} ${SM.unit(u)}`
}
