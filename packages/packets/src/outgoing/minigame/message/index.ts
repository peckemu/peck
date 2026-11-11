import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A message to a minigame
 * @class
 */
export class MinigameMessageOutgoing extends SmartFox.xt(
  Outgoing.MinigameMessage,
  {
    /**
     * What is said
     */
    data: SmartFox.rest(Field.string()),
  },
) {}

/**
 * The art studio's upload token
 * @class
 */
export class MinigameTokenOutgoing extends SmartFox.xt(
  Outgoing.MinigameMessage,
  {
    /**
     * Marks it as a token reply
     */
    command: Field.default(Field.string(), 'tkn'),
    /**
     * Whether a token was given
     */
    issued: Field.boolean(),
    /**
     * A slot the client skips
     */
    unused: Field.default(Field.int32(), 0),
    /**
     * The token, or blank
     */
    token: Field.string(),
    /**
     * Another slot the client skips
     */
    spare: Field.default(Field.int32(), 0),
    /**
     * What the token is for
     */
    purpose: Field.default(Field.int32(), 1),
  },
) {}
