import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Names a hatched egg
 * @class
 */
export class PetNameIncoming extends SmartFox.xt(Incoming.PetName, {
  /**
   * The pet
   */
  invId: Field.int32(),
  /**
   * The first part of its name
   */
  firstNameId: Field.int32(),
  /**
   * The second part of its name
   */
  secondNameId: Field.int32(),
}) {}
