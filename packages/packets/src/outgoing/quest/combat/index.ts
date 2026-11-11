import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { unsigned } from '../../unsigned/index.ts'
import { Outgoing } from '../../headers/index.ts'

/**
 * Health as a rounded percentage
 * @param health health left
 * @param maxHealth most it can be
 */
export const percentOf = (health: number, maxHealth: number): number =>
  maxHealth > 0 ? Math.round((Math.max(0, health) * 100) / maxHealth) : 0

/**
 * An actor attacks a player
 * @class
 */
export class QuestAttackOutgoing extends SmartFox.xt(Outgoing.QuestAttack, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * The weapon
   */
  weaponDefId: Field.int32(),
  /**
   * Its colour
   */
  color: unsigned,
}) {}

/**
 * A beam zaps
 * @class
 */
export class QuestBeamZapOutgoing extends SmartFox.xt(Outgoing.QuestBeamZap, {
  /**
   * The beam
   */
  actorId: Field.string(),
  /**
   * The player's session id
   */
  userId: Field.int32(),
}) {}

/**
 * A phantom zaps a player
 * @class
 */
export class QuestPhantomZapOutgoing extends SmartFox.xt(
  Outgoing.QuestPhantomZap,
  {
    /**
     * The phantom
     */
    actorId: Field.string(),
    /**
     * The player's session id
     */
    userId: Field.int32(),
  },
) {}

/**
 * A player was defeated
 * @class
 */
export class QuestDeadOutgoing extends SmartFox.xt(Outgoing.QuestDead, {
  /**
   * The player's session id
   */
  userId: Field.int32(),
}) {}

/**
 * A player may come back
 * @class
 */
export class QuestRespawnOutgoing extends SmartFox.xt(
  Outgoing.QuestRespawn,
  {},
) {}

/**
 * A player's health
 * @class
 */
export class QuestHealthOutgoing extends SmartFox.xt(Outgoing.QuestHealth, {
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * The health percentage
   */
  healthPercent: Field.int32(),
  /**
   * The change
   */
  change: Field.int32(),
  /**
   * The health now
   */
  health: Field.int32(),
  /**
   * The most health
   */
  maxHealth: Field.int32(),
}) {}

/**
 * A player came back
 * @class
 */
export class QuestRespawnedOutgoing extends SmartFox.xt(
  Outgoing.QuestRespawned,
  {
    /**
     * The player's session id
     */
    userId: Field.int32(),
    /**
     * The health percentage
     */
    healthPercent: Field.int32(),
    /**
     * The change
     */
    change: Field.int32(),
    /**
     * The health now
     */
    health: Field.int32(),
    /**
     * The most health
     */
    maxHealth: Field.int32(),
    /**
     * Where across
     */
    x: Field.int32(),
    /**
     * Where down
     */
    y: Field.int32(),
  },
) {}

/**
 * A weapon was thrown
 * @class
 */
export class QuestThrowOutgoing extends SmartFox.xt(Outgoing.QuestThrow, {
  /**
   * The weapon
   */
  weaponDefId: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * The actor that threw it, or empty
   */
  actorId: Field.default(Field.string(), ''),
  /**
   * The player who threw it
   */
  userId: Field.int32(),
  /**
   * Its colour
   */
  color: unsigned,
}) {}

/**
 * A weapon was swung
 * @class
 */
export class QuestSwipeOutgoing extends SmartFox.xt(Outgoing.QuestSwipe, {
  /**
   * The weapon
   */
  weaponDefId: Field.int32(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * The actor that swung it, or empty
   */
  actorId: Field.default(Field.string(), ''),
  /**
   * The player who swung it
   */
  userId: Field.int32(),
  /**
   * Its colour
   */
  color: unsigned,
}) {}
