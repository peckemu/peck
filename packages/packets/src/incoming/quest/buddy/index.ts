import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins a buddy's adventure
 * @class
 */
export class QuestJoinBuddyIncoming extends SmartFox.xt(
  Incoming.QuestJoinBuddy,
  {
    /**
     * The player's room
     */
    roomName: Field.string(),
    /**
     * The buddy's username
     */
    buddyUserName: Field.string(),
  },
) {}
