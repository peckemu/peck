import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Kinds of room the client knows
 */
export const RoomType = {
  /**
   * Any ordinary room
   */
  Normal: 0,
  /**
   * A player's den
   */
  Den: 2,
  /**
   * A room with a party on
   */
  Party: 5,
} as const

/**
 * A den to load
 */
export type LoadedDen = {
  /**
   * The room it loads
   */
  readonly pathName: string

  /**
   * Land 0 or ocean 1
   */
  readonly enviroType: number

  /**
   * The den room's definition id
   */
  readonly denDefId: number

  /**
   * The room's definition id
   */
  readonly roomDefId: number
}

/**
 * What room to load
 * @class
 */
export class RoomPropertiesOutgoing extends SmartFox.xt(
  Outgoing.RoomProperties,
  {
    /**
     * The room's name
     */
    pathName: Field.string(),
    /**
     * Land 0, ocean 1 or both 2
     */
    environmentType: Field.int32(),
    /**
     * The kind of room
     */
    roomType: Field.default(Field.int32(), RoomType.Normal),
    /**
     * The party or den, or 0
     */
    secondaryDefId: Field.default(Field.int32(), 0),
    /**
     * How far it is zoomed
     */
    zoom: Field.default(Field.int32(), 100),
    /**
     * The room's def id
     */
    roomDefId: Field.int32(),
    /**
     * Extra room data
     */
    customData: Field.default(Field.string(), ''),
  },
) {
  /**
   * Says what den to load
   * @param roomId The instance's id
   * @param den The den
   * @returns The packet
   */
  public static den(roomId: number, den: LoadedDen): RoomPropertiesOutgoing {
    return new RoomPropertiesOutgoing({
      room: roomId,
      pathName: den.pathName,
      environmentType: den.enviroType,
      roomType: RoomType.Den,
      secondaryDefId: den.denDefId,
      roomDefId: den.roomDefId,
    })
  }
}
