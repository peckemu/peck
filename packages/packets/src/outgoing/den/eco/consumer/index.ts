import { Field, Packet } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../../headers/index.ts'

/**
 * An eco item and the state it's in
 * @class
 */
export class EcoConsumer extends Packet.of({
  /**
   * Which den item
   */
  invIdx: Field.int32(),
  /**
   * On or off
   */
  stateId: Field.int32(),
}) {}

/**
 * The den's eco item switches
 * @class
 */
export class DenEcoConsumerOutgoing extends SmartFox.xt(
  Outgoing.DenEcoConsumer,
  {
    /**
     * The power drawn
     */
    ecoPointsConsumed: Field.int32(),
    /**
     * The den's eco score
     */
    ecoScore: Field.int32(),
    /**
     * The eco items
     */
    consumers: Field.list(Field.packet(EcoConsumer)),
  },
) {}
