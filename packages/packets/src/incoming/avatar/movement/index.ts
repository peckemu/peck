import { Field, Packet } from '@netifyjs/protocol'

import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * One step the avatar takes
 * @class
 */
export class MovementPoint extends Packet.of({
  /**
   * Across
   */
  x: Field.int32(),
  /**
   * Down
   */
  y: Field.int32(),
}) {}

/**
 * The player moved
 * @class
 */
export class MovementIncoming extends SmartFox.xt(Incoming.Movement, {
  /**
   * The queued positions
   */
  points: Field.list(Field.packet(MovementPoint)),
  /**
   * The idle animation
   */
  animation: Field.uint32(),
  /**
   * Whether the avatar was placed
   */
  immediate: Field.boolean(),
}) {}
