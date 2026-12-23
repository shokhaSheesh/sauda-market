import { SM } from './sm'

/* Sign-in with a login and a password: the panel's staff, agents and couriers. The office creates the account and hands it over.
 * Demo only: the check runs in the browser. With the API the server keeps a hash and checks it; the app never stores a password. */
export type Account = { login: string; pass: string }
export const DEMO_PASS = 'sauda2026'
const DEMO: Record<string, string> = {
  u1: 'dinara', u2: 'askhat', u3: 'ruslan', u4: 'serik', u5: 'gulmira',
  a1: 'nurlan', a2: 'aigul', a3: 'timur', a4: 'madina', a5: 'erasyl', a6: 'bekzat',
  c1: 'bauyrzhan', c2: 'arman', c3: 'daniyar', c4: 'yerbolat',
}
export const MIN_PASS = 8
export const accountOf = (id: string): Account => SM.S.accounts[id] ?? { login: DEMO[id] ?? '', pass: DEMO[id] ? DEMO_PASS : '' }
export const loginOf = (id: string): string => accountOf(id).login
/** The demo password still works for this account. */
export const isDemoPass = (id: string): boolean => accountOf(id).pass === DEMO_PASS

const people = (): { id: string; off?: boolean }[] => [...SM.staff(), ...SM.agents(), ...SM.couriers()]
export const cleanLogin = (s: string): string => s.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30)
/** One login = one person in all the apps. */
export const loginTaken = (login: string, id?: string): boolean => people().some(p => p.id !== id && loginOf(p.id) === login)
/** An empty password keeps the old one. */
export function setAccount(id: string, login: string, pass: string) {
  SM.S.accounts[id] = { login, pass: pass || accountOf(id).pass }
  SM.save()
}

/** Who signs in: the person, or why not. The same answer for a wrong login and a wrong password. */
export function checkAccount<T extends { id: string; off?: boolean }>(list: T[], login: string, pass: string): T | 'wrong' | 'off' {
  const p = list.find(x => loginOf(x.id) === login.trim().toLowerCase())
  return !p || !pass || accountOf(p.id).pass !== pass ? 'wrong' : p.off ? 'off' : p
}

const LAT: Record<string, string> = { а: 'a', ә: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', қ: 'k', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ұ: 'u', ү: 'u', ф: 'f', х: 'kh', һ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', і: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' }
/** «Нурлан Абдиев» → «nurlan», if taken «nurlan.abdiev», then with a number. */
export function suggestLogin(name: string, id?: string): string {
  const [a = '', ...rest] = name.trim().toLowerCase().split(/\s+/).map(w => cleanLogin([...w].map(c => LAT[c] ?? c).join('')))
  if (a.length < 2) return ''
  const full = cleanLogin([a, rest.join('')].filter(Boolean).join('.')), free = (l: string) => !loginTaken(l, id)
  if (free(a)) return a
  if (free(full)) return full
  let n = 2
  while (!free(full + n)) n++
  return full + n
}
/** Ten letters and digits, without those that are easy to mix up (0 and O, 1 and l). */
export function newPass(): string {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789', n = crypto.getRandomValues(new Uint8Array(10))
  return [...n].map(x => abc[x % 32]).join('')
}
