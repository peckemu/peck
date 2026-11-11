import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Joins a private adventure
 * @class
 */
export class QuestJoinPrivateIncoming extends SmartFox.xt(
  Incoming.QuestJoinPrivate,
  {
    /**
     * The player's room
     */
    roomName: Field.string(),
    /**
     * The host's username
     */
    hostUserName: Field.string(),
  },
) {}
