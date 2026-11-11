import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../../headers/index.ts'

/**
 * The den's eco system
 * @class
 */
export class DenEcoStateOutgoing extends SmartFox.xt(Outgoing.DenEcoState, {
  /**
   * The placed wind turbines
   */
  numActiveWindTurbines: Field.int32(),
  /**
   * The placed solar panels
   */
  numActiveSolarPanels: Field.int32(),
  /**
   * The eco items
   */
  numConsumerItems: Field.int32(),
  /**
   * The power made
   */
  ecoPowerGeneration: Field.int32(),
  /**
   * The power drawn
   */
  ecoPowerConsumption: Field.int32(),
  /**
   * The eco score the next gift needs
   */
  ecoScoreRequired: Field.int32(),
  /**
   * The next gift's bit, or -1
   */
  nextRewardBitIndex: Field.int32(),
  /**
   * Eco credits earned but not yet redeemed
   */
  unredeemedEcoCredits: Field.int32(),
  /**
   * Seconds to the next eco credit
   */
  secondsUntilNextEcoCredit: Field.int32(),
}) {}
