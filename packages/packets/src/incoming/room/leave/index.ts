import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Leaves a game inside the room
 * @class
 */
export class RoomLeaveIncoming extends SmartFox.xt(Incoming.RoomLeave, {
  /**
   * The game's room
   */
  roomId: Field.int32(),
}) {}
