import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the animal was recoloured
 * @class
 */
export class AvatarPaintOutgoing extends SmartFox.xt(Outgoing.AvatarPaint, {
  /**
   * Whether it was
   */
  result: Field.int32(),
}) {
  /**
   * Says it was recoloured
   * @param room The room
   * @returns The packet
   */
  public static painted(room: number): AvatarPaintOutgoing {
    return AvatarPaintOutgoing.of({
      room,
      result: 1,
    })
  }

  /**
   * Says it wasn't
   * @param room The room
   * @returns The packet
   */
  public static refused(room: number): AvatarPaintOutgoing {
    return AvatarPaintOutgoing.of({
      room,
      result: 0,
    })
  }
}

/**
 * A player's name bar changed
 * @class
 */
export class NameBarOutgoing extends SmartFox.xt(Outgoing.NameBar, {
  /**
   * The player in the room
   */
  userId: Field.int32(),
  /**
   * Their name bar
   */
  nameBarData: Field.int32(),
}) {}
