import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A staff action notice
 * @class
 */
export class ModerationNoticeOutgoing extends SmartFox.xt(
  Outgoing.ModerationNotice,
  {
    /**
     * What staff did
     */
    action: Field.string(),
    /**
     * Its details
     */
    details: SmartFox.rest(Field.int32()),
  },
) {
  /**
   * Tells of a ban
   * @param room The target room
   * @param seconds The seconds left, or -1
   * @returns The packet
   */
  public static banned(
    room: number,
    seconds: number,
  ): ModerationNoticeOutgoing {
    return ModerationNoticeOutgoing.notice(room, 'fb', [1, seconds])
  }

  /**
   * Tells of a silence
   * @param room The target room
   * @param minutes The minutes left, or -1
   * @returns The packet
   */
  public static silenced(
    room: number,
    minutes: number,
  ): ModerationNoticeOutgoing {
    return ModerationNoticeOutgoing.notice(room, 'fs', [minutes])
  }

  /**
   * Tells of a lifted silence
   * @param room The target room
   * @returns The packet
   */
  public static unsilenced(room: number): ModerationNoticeOutgoing {
    return ModerationNoticeOutgoing.notice(room, 'fs', [0])
  }

  /**
   * Tells of a kick
   * @param room The target room
   * @returns The packet
   */
  public static kicked(room: number): ModerationNoticeOutgoing {
    return ModerationNoticeOutgoing.notice(room, 'fk', [0])
  }

  /**
   * Builds a notice
   * @param room The target room
   * @param action What staff did
   * @param details Its details
   * @returns The packet
   */
  private static notice(
    room: number,
    action: string,
    details: readonly number[],
  ): ModerationNoticeOutgoing {
    return new ModerationNoticeOutgoing({ room, action, details })
  }
}
