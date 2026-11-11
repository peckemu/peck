import { eventsRouter } from './routes/index.ts'
import { type Module } from '../module/index.ts'

/**
 * Parties coming up in game
 */
export const eventsModule = {
  prefix: '/events',
  router: eventsRouter,
} as const satisfies Module
