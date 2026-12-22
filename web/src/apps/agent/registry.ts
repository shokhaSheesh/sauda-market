import { SM } from '../../sm'
import { myClients, ownerName } from './clientData'

/** Mock state registry: what a BIN lookup returns for companies that aren't on Sauda yet. */
export type Company = { bin: string; legal: string; name: string; addr: string; owner: string; type: string }
const REGISTRY: Company[] = [
  { bin: '240440018732', legal: 'ТОО «Алтын Дала Трейд»', name: 'Магазин «Алтын Дала»', addr: 'Алмалинский р-н, ул. Толе би, 158', owner: 'Бахыт Касымов', type: 'shop' },
  { bin: '910227300418', legal: 'ИП Сатыбалдиева Гульнара', name: 'Минимаркет «Гүлнар»', addr: 'Бостандыкский р-н, ул. Тимирязева, 71', owner: 'Гульнара Сатыбалдиева', type: 'shop' },
  { bin: '230640025519', legal: 'ТОО «Нан Хаус»', name: 'Кафе «Нан Хаус»', addr: 'Медеуский р-н, ул. Кабанбай батыра, 88', owner: 'Асель Нурпеисова', type: 'cafe' },
]
const allShops = (): any[] => SM.D.shops.concat(SM.S.leadsNew || [])

export type BinResult =
  | { kind: 'mine'; shop: any }
  | { kind: 'other'; shop: any; agent: string | null }
  | { kind: 'found'; company: Company }
  | { kind: 'unknown' }

/** One shop belongs to one agent, so a BIN that is already on Sauda can't be added again. */
export function lookupBin(bin: string): BinResult {
  const shop = allShops().find(s => s.bin === bin)
  if (shop) return myClients().some(s => s.id === shop.id) ? { kind: 'mine', shop } : { kind: 'other', shop, agent: ownerName(shop.id) }
  const company = REGISTRY.find(c => c.bin === bin)
  return company ? { kind: 'found', company } : { kind: 'unknown' }
}
