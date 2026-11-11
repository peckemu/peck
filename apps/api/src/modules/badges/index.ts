import { badgesRouter } from './routes/index.ts'
import { type Module } from '../module/index.ts'

/**
 * Badges staff hand out
 */
export const badgesModule = {
  prefix: '/badges',
  router: badgesRouter,
} as const satisfies Module
