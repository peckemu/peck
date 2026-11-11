import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins a room
 * @class
 */
export class RoomJoinIncoming extends SmartFox.xt(Incoming.RoomJoin, {
  /**
   * The full room name
   */
  target: Field.string(),
  /**
   * Whether a foreign room was allowed
   */
  confirmLanguageChange: Field.int32(),
  /**
   * Whether to join unseen
   */
  invisible: Field.int32(),
  /**
   * How the instance is picked
   */
  joinType: Field.int32(),
}) {}
