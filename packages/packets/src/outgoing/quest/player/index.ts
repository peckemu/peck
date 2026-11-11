import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A player left an adventure
 * @class
 */
export class QuestPlayerLeftOutgoing extends SmartFox.xt(
  Outgoing.QuestPlayerLeft,
  {
    /**
     * The player's session id
     */
    userId: Field.int32(),
    /**
     * Their animal's name
     */
    avatarName: Field.string(),
  },
) {}

/**
 * A player went to another adventure room
 * @class
 */
export class QuestRoomChangeOutgoing extends SmartFox.xt(
  Outgoing.QuestRoomChange,
  {
    /**
     * The player's session id
     */
    userId: Field.int32(),
    /**
     * The room
     */
    roomName: Field.string(),
    /**
     * Where across
     */
    x: Field.int32(),
    /**
     * Where down
     */
    y: Field.int32(),
  },
) {}

/**
 * A player moved in a side scrolling adventure
 * @class
 */
export class QuestScrollOutgoing extends SmartFox.xt(Outgoing.QuestScroll, {
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * The keys down and the move
   */
  flags: Field.int32(),
}) {}

/**
 * A player is disguised
 * @class
 */
export class QuestAvatarSwitchOutgoing extends SmartFox.xt(
  Outgoing.QuestAvatarSwitch,
  {
    /**
     * The disguise, or -1
     */
    avatarRefId: Field.int32(),
    /**
     * The player's session id
     */
    userId: Field.int32(),
  },
) {}
