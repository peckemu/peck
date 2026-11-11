import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * One user variable as the client gets it
 * @class
 */
export class SentVariable extends Packet.of({
  /**
   * Which variable
   */
  varId: Field.int32(),
  /**
   * How the value is stored
   */
  type: Field.int32(),
  /**
   * Its value
   */
  value: Field.float64(),
}) {}

/**
 * The player's user variables
 * @class
 */
export class UserVariablesOutgoing extends SmartFox.xt(Outgoing.UserVariables, {
  /**
   * The variables
   */
  userVars: Field.list(Field.packet(SentVariable)),
}) {}
