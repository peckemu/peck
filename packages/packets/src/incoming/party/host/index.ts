import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * Hosts a party
 * @class
 */
export class PartyHostIncoming extends SmartFox.xt(Incoming.PartyHost, {
  /**
   * The party
   */
  defId: Field.int32(),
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
   * The song it plays
   */
  songDefId: Field.int32(),
}) {}
