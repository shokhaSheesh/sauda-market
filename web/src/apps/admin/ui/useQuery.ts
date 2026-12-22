import { useSearchParams } from 'react-router'

/** List state (filters, search, sorting, page) kept in the URL, so Back restores it. Any change but paging returns to page 1. */
export function useQuery() {
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (patch: Record<string, string>) => setParams(prev => {
    const p = new URLSearchParams(prev)
    if (!('page' in patch)) p.delete('page')
    for (const [k, v] of Object.entries(patch)) { if (v) p.set(k, v); else p.delete(k) }
    return p
  }, { replace: true })
  return { get, set }
}
