import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks how many buddies are in each land
 * @class
 */
export class RoomCountIncoming extends SmartFox.xt(Incoming.RoomCount, {}) {}
