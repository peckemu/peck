import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether the clothing changed
 * @class
 */
export class ItemUseOutgoing extends SmartFox.xt(Outgoing.ItemUse, {
  /**
   * Whether it did
   */
  result: Field.int32(),
}) {
  /**
   * Says it changed
   * @param room The room
   * @returns The packet
   */
  public static dressed(room: number): ItemUseOutgoing {
    return ItemUseOutgoing.of({
      room,
      result: 1,
    })
  }

  /**
   * Says it didn't
   * @param room The room
   * @returns The packet
   */
  public static refused(room: number): ItemUseOutgoing {
    return ItemUseOutgoing.of({
      room,
      result: 0,
    })
  }
}
