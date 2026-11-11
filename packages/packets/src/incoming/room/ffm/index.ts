import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the first five minutes room
 * @class
 */
export class FirstFiveMinutesIncoming extends SmartFox.xt(
  Incoming.FirstFiveMinutes,
  {},
) {}
