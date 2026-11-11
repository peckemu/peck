import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * The player's unlocked pets
 * @class
 */
export class PetsUnlockedOutgoing extends SmartFox.xt(Outgoing.PetsUnlocked, {
  /**
   * The unlocked kinds
   */
  unlockedPets: Field.string(),
}) {}
