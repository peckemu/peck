import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Makes the player's first animal
 * @class
 */
export class AvatarFastPassIncoming extends SmartFox.xt(
  Incoming.AvatarFastPass,
  {
    /**
     * The kind of animal
     */
    avTypeId: Field.int32(),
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
  },
) {}
