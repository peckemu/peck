import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the masterpieces
 * @class
 */
export class MasterpiecesIncoming extends SmartFox.xt(
  Incoming.Masterpieces,
  {},
) {}
