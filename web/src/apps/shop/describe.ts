import { SM } from '../../sm'

/** Description from the product card. */
export const describe = (p: any): string => SM.tx(p.desc)
