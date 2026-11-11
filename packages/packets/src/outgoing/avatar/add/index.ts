import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Whether another animal was added
 * @class
 */
export class AvatarAddOutgoing extends SmartFox.xt(Outgoing.AvatarAdd, {
  /**
   * The result
   */
  status: Field.int32(),
  /**
   * The new animal's id
   */
  perUserAvId: Field.int32(),
  /**
   * The new animal's slot
   */
  avInvId: Field.int32(),
}) {
  /**
   * Says the animal was added
   * @param room The room
   * @param perUserAvId Its id among the player's animals
   * @param avInvId Its slot
   * @returns The packet
   */
  public static added(
    room: number,
    perUserAvId: number,
    avInvId: number,
  ): AvatarAddOutgoing {
    return AvatarAddOutgoing.of({
      room,
      status: 1,
      perUserAvId,
      avInvId,
    })
  }

  /**
   * Says it wasn't
   * @param room The room
   * @returns The packet
   */
  public static refused(room: number): AvatarAddOutgoing {
    return AvatarAddOutgoing.of({
      room,
      status: 0,
      perUserAvId: 0,
      avInvId: 0,
    })
  }
}
