import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player at a minigame
 * @class
 */
export class SeatedPlayer extends Packet.of({
  /**
   * Their avatar
   */
  perUserAvId: Field.int32(),
  /**
   * Their username
   */
  userName: Field.string(),
}) {}

/**
 * A minigame starts
 * @class
 */
export class MinigameStartOutgoing extends SmartFox.xt(Outgoing.MinigameStart, {
  /**
   * Each player's session id
   */
  userIds: Field.list(Field.int32()),
  /**
   * The players, in the same order
   */
  players: SmartFox.rest(Field.packet(SeatedPlayer)),
  /**
   * The game's layout, or null
   */
  pattern: Field.optional(Field.int32()),
}) {}
