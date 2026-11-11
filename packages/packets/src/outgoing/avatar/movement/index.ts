import { Field, Packet } from '@netifyjs/protocol'

import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * One step on an avatar's path
 * @class
 */
export class PathPoint extends Packet.of({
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
 * One avatar and where it walks
 * @class
 */
export class MovedAvatar extends Packet.of({
  /**
   * Who moved
   */
  userId: Field.int32(),
  /**
   * Where it goes
   */
  path: Field.list(Field.packet(PathPoint)),
  /**
   * Whether it jumps there
   */
  teleport: Field.boolean(),
}) {}

/**
 * Avatars in the room moved
 * @class
 */
export class MovementOutgoing extends SmartFox.xt(Outgoing.Movement, {
  /**
   * The moved avatars
   */
  avatars: Field.list(Field.packet(MovedAvatar)),
}) {}
