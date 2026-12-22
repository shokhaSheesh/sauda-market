/** Reads the first sheet of an .xlsx file as rows of texts. Numbers come as «3960» or «6.5», empty cells as ''. Throws when it isn't such a file. */
export async function readXlsx(data: ArrayBuffer): Promise<string[][]> {
  const files = await unzip(new Uint8Array(data)), get = async (p: string) => (await files[p]?.() ?? '').replace(/<(\/?)\w+:/g, '<$1')
  const book = await get('xl/workbook.xml'), rels = await get('xl/_rels/workbook.xml.rels')
  const rid = book.match(/<sheet\b[^>]*\br:id="([^"]+)"/)?.[1]
  const target = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map(m => m[0]).find(t => attr(t, 'Id') === rid)
  const path = target ? attr(target, 'Target').replace(/^\//, '').replace(/^(?!xl\/)/, 'xl/') : 'xl/worksheets/sheet1.xml'
  const xml = await get(path)
  if (!xml.includes('<worksheet')) throw new Error('not a spreadsheet')
  const shared = [...(await get('xl/sharedStrings.xml')).matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map(m => texts(m[1] ?? ''))
  const rows: string[][] = []
  for (const [, tag, body = ''] of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const row: string[] = []
    let x = 0
    for (const [, a, inner = ''] of body.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = attr(a, 'r').replace(/\d/g, ''), type = attr(a, 't'), v = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/)?.[1] ?? ''
      if (ref) x = [...ref].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1
      row[x++] = (type === 's' ? shared[Number(v)] ?? '' : type === 'inlineStr' ? texts(inner) : type === 'str' ? plain(v) : type === 'b' ? v : type === 'e' ? '' : number(v)).trim()
    }
    rows[(Number(attr(tag, 'r')) || rows.length + 1) - 1] = Array.from(row, c => c ?? '')
  }
  return Array.from(rows, r => r ?? [])
}
const attr = (tag: string, name: string): string => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] ?? ''
const plain = (s: string) => s.replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
/** All text runs of a cell, without phonetic hints. */
const texts = (s: string) => [...s.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)].map(m => plain(m[1] ?? '')).join('')
/** A long barcode may be written as 5.449000000996E12. */
const number = (v: string) => { const n = Number(v); return v === '' || Number.isNaN(n) ? v : Number.isInteger(n) ? n.toFixed(0) : String(Number(n.toFixed(6))) }

async function unzip(b: Uint8Array<ArrayBuffer>): Promise<Record<string, () => Promise<string>>> {
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength), dec = new TextDecoder(), out: Record<string, () => Promise<string>> = {}
  let end = b.length - 22
  while (end >= 0 && d.getUint32(end, true) !== 0x06054b50) end--
  if (end < 0) throw new Error('not a zip')
  for (let k = d.getUint16(end + 10, true), at = d.getUint32(end + 16, true); k > 0; k--) {
    const method = d.getUint16(at + 10, true), size = d.getUint32(at + 20, true), nameLen = d.getUint16(at + 28, true), from = d.getUint32(at + 42, true)
    const name = dec.decode(b.subarray(at + 46, at + 46 + nameLen))
    out[name] = async () => {
      const start = from + 30 + d.getUint16(from + 26, true) + d.getUint16(from + 28, true), part = b.slice(start, start + size)
      return method === 0 ? dec.decode(part) : new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
    }
    at += 46 + nameLen + d.getUint16(at + 30, true) + d.getUint16(at + 32, true)
  }
  return out
}
