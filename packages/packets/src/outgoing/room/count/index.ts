import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * How many buddies are in a land
 */
export type LandCount = {
  /**
   * A room in the land
   */
  readonly name: string

  /**
   * How many buddies are there
   */
  readonly users: number
}

/**
 * A land and how many buddies are in it
 * @class
 */
export class CountedRoom extends Packet.of({
  /**
   * The land
   */
  name: Field.string(),
  /**
   * Buddies there
   */
  users: Field.int32(),
}) {}

/**
 * How many buddies are in each land
 * @class
 */
export class RoomCountOutgoing extends SmartFox.xt(Outgoing.RoomCount, {
  /**
   * The lands
   */
  lands: Field.list(Field.packet(CountedRoom)),
}) {}
