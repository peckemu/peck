import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A den the player owns
 * @class
 */
export class OwnedDenRoom extends Packet.of({
  /**
   * Its inventory slot
   */
  invIdx: Field.int32(),
  /**
   * Which den it is
   */
  defId: Field.int32(),
}) {}

/**
 * The player's den rooms
 * @class
 */
export class DenRoomsOutgoing extends SmartFox.xt(Outgoing.DenRooms, {
  /**
   * The den rooms
   */
  rooms: Field.list(Field.packet(OwnedDenRoom)),
}) {}
