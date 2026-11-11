import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Adds another animal
 * @class
 */
export class AvatarAddIncoming extends SmartFox.xt(Incoming.AvatarAdd, {
  /**
   * The first part of its name
   */
  firstNameId: Field.int32(),
  /**
   * The middle part of its name
   */
  middleNameId: Field.int32(),
  /**
   * The last part of its name
   */
  lastNameId: Field.int32(),
  /**
   * The kind of animal
   */
  avTypeId: Field.int32(),
  /**
   * The custom animal, or -1
   */
  customAvId: Field.int32(),
  /**
   * The diamond shop entry, or -1
   */
  diamondDefId: Field.int32(),
  /**
   * The shop, or -1
   */
  shopId: Field.int32(),
}) {}
