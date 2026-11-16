import { authHandlers } from './auth'
import { ridesHandlers } from './rides'
import { vicegoHandlers } from './vicego'

export const handlers = [...authHandlers, ...vicegoHandlers, ...ridesHandlers]
