/** Text, number, or a date: «2026-12-16» / «2026-12-16T14:30» becomes a real Excel date. Barcodes are passed as text, so Excel keeps every digit. */
export type Val = string | number | null | undefined
/** `info`: «label — value» lines above the table. Lines without a value are left out. */
export type Sheet = { name: string; info?: [string, Val][]; head: string[]; rows: Val[][] }

const enc = new TextEncoder()
const esc = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const DATE = /^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/
const colName = (n: number): string => (n < 26 ? '' : colName(Math.floor(n / 26) - 1)) + String.fromCharCode(65 + (n % 26))

/* styles: 0 plain, 1 bold, 2 number, 3 date, 4 date and time, 5 number with a fraction */
const STYLES = `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd.mm.yyyy"/><numFmt numFmtId="165" formatCode="dd.mm.yyyy hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>${[3, 164, 165, 4].map(n => `<xf numFmtId="${n}" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>`).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`

function sheetXml({ info = [], head, rows }: Sheet): string {
  const lines = info.filter(([, v]) => v != null && v !== '')
  const all: { r: Val[]; bold?: boolean }[] = [...lines.map(r => ({ r: r as Val[] })), ...(lines.length ? [{ r: [] }] : []), { r: head, bold: true }, ...rows.map(r => ({ r }))]
  const top = lines.length ? lines.length + 2 : 1
  const cell = (v: Val, ref: string, bold?: boolean): string => {
    if (v == null || v === '') return ''
    if (typeof v === 'number') return `<c r="${ref}" s="${Number.isInteger(v) ? 2 : 5}"><v>${v}</v></c>`
    if (DATE.test(v)) return `<c r="${ref}" s="${v.length > 10 ? 4 : 3}"><v>${Date.parse(v.length > 10 ? v + 'Z' : v) / 864e5 + 25569}</v></c>`
    return `<c r="${ref}" t="inlineStr"${bold ? ' s="1"' : ''}><is><t xml:space="preserve">${esc(v)}</t></is></c>`
  }
  const width = head.map((h, k) => Math.min(50, Math.max(h.length, 10, ...rows.map(r => { const v = r[k]; return typeof v === 'string' && DATE.test(v) ? 16 : String(v ?? '').length }), ...(k < 2 ? lines.map(l => String(l[k] ?? '').length) : [])) + 2))
  return `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${top}" topLeftCell="A${top + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${width.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${
    all.map(({ r, bold }, y) => `<row r="${y + 1}">${r.map((v, x) => cell(v, colName(x) + (y + 1), bold)).join('')}</row>`).join('')}</sheetData></worksheet>`
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 })
const crc = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const bytes = (...f: [size: 2 | 4, v: number][]) => { const o: number[] = []; for (const [s, v] of f) for (let k = 0; k < s; k++) o.push((v >>> (8 * k)) & 255); return new Uint8Array(o) }

/** An .xlsx is a zip of XML files; they are stored without compression. */
function zip(files: [string, string][]): Uint8Array<ArrayBuffer>[] {
  const body: Uint8Array<ArrayBuffer>[] = [], dir: Uint8Array<ArrayBuffer>[] = []
  let at = 0, dirSize = 0
  for (const [path, text] of files) {
    const name = enc.encode(path), data = enc.encode(text)
    const common = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x21], [4, crc(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]] as [2 | 4, number][]
    const local = bytes([4, 0x04034b50], ...common), entry = bytes([4, 0x02014b50], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at])
    body.push(local, name, data); dir.push(entry, name)
    at += local.length + name.length + data.length; dirSize += entry.length + name.length
  }
  return [...body, ...dir, bytes([4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, dirSize], [4, at], [2, 0])]
}

export function xlsx(sheets: Sheet[]): Uint8Array<ArrayBuffer>[] {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006'
  const n = sheets.map((_, k) => k + 1)
  return zip([
    ['[Content_Types].xml', `${X}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}.styles+xml"/>${n.map(k => `<Override PartName="/xl/worksheets/sheet${k}.xml" ContentType="${T}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${n.map(k => `<sheet name="${esc(sheets[k - 1].name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31))}" sheetId="${k}" r:id="rId${k}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${P}/relationships">${n.map(k => `<Relationship Id="rId${k}" Type="${R}/worksheet" Target="worksheets/sheet${k}.xml"/>`).join('')}<Relationship Id="rId0" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', X + STYLES],
    ...sheets.map((s, k): [string, string] => [`xl/worksheets/sheet${k + 1}.xml`, X + sheetXml(s)]),
  ])
}
