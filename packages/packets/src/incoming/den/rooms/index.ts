import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Asks for the player's den rooms
 * @class
 */
export class DenRoomsIncoming extends SmartFox.xt(Incoming.DenRooms, {}) {}
