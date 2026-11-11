import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Looks a player up by name
 * @class
 */
export class AvatarLookupIncoming extends SmartFox.xt(Incoming.AvatarLookup, {
  /**
   * The player's username
   */
  userName: Field.string(),
  /**
   * Whether it is a name search
   */
  userLookup: Field.int32(),
}) {}

/**
 * Looks a player up by room id
 * @class
 */
export class AvatarLookupByIdIncoming extends SmartFox.xt(
  Incoming.AvatarLookupById,
  {
    /**
     * The player's id in the room
     */
    userId: Field.int32(),
    /**
     * Whether it is a name search
     */
    userLookup: Field.int32(),
  },
) {}
