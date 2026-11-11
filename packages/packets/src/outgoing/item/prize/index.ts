import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * A prize to keep or throw away
 * @class
 */
export class ItemPrizeOutgoing extends SmartFox.xt(Outgoing.ItemPrize, {
  /**
   * The user variable the answer sets
   */
  userVarId: Field.int32(),
  /**
   * Whether it is clothing
   */
  clothing: Field.boolean(),
  /**
   * The prize's definition id
   */
  defId: Field.int32(),
  /**
   * The prize's name string
   */
  nameStrId: Field.int32(),
  /**
   * The prize's description string
   */
  descStrId: Field.int32(),
  /**
   * The prize's colour
   */
  color: Field.uint32(),
}) {}
