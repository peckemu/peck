import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A room in the client's table
 * @class
 */
export class ListedRoom extends Packet.of({
  /**
   * Its id
   */
  id: Field.int32(),
  /**
   * Its name
   */
  name: Field.string(),
  /**
   * Most players it takes
   */
  capacity: Field.int32(),
  /**
   * Whether an empty room closes
   */
  temporary: Field.boolean(),
  /**
   * Whether it runs a game
   */
  game: Field.boolean(),
  /**
   * Players in it now
   */
  users: Field.int32(),
}) {}

/**
 * The rooms the client knows
 * @class
 */
export class RoomListOutgoing extends SmartFox.xt(Outgoing.RoomList, {
  /**
   * The rooms, limbo first
   */
  rooms: Field.list(Field.packet(ListedRoom)),
}) {}
