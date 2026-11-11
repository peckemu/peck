import { Field } from '@netifyjs/protocol'
import { SmartFox } from '@peck/protocol'

import { Outgoing } from '../../headers/index.ts'

/**
 * Adventure experience earned
 * @class
 */
export class QuestXpOutgoing extends SmartFox.xt(Outgoing.QuestXp, {
  /**
   * The experience just earned
   */
  earned: Field.int32(),
  /**
   * The experience in all
   */
  totalXp: Field.int32(),
  /**
   * The level before
   */
  previousLevel: Field.int32(),
  /**
   * The level now
   */
  level: Field.int32(),
  /**
   * The way to the next level
   */
  levelProgress: Field.float64(),
  /**
   * The actor that gave it
   */
  actorId: Field.string(),
}) {}

/**
 * A player levelled up
 * @class
 */
export class QuestLevelOutgoing extends SmartFox.xt(Outgoing.QuestLevel, {
  /**
   * The player's session id
   */
  userId: Field.int32(),
  /**
   * The new level
   */
  level: Field.int32(),
}) {}

/**
 * An adventure award
 * @class
 */
export class QuestAwardOutgoing extends SmartFox.xt(Outgoing.QuestAward, {
  /**
   * The user variable
   */
  userVarId: Field.int32(),
  /**
   * Its value
   */
  value: Field.int32(),
}) {}

/**
 * The crystals gathered
 * @class
 */
export class QuestCrystalsOutgoing extends SmartFox.xt(Outgoing.QuestCrystals, {
  /**
   * How many
   */
  crystals: Field.int32(),
}) {}

/**
 * The player's attack and defence
 * @class
 */
export class QuestStatsOutgoing extends SmartFox.xt(Outgoing.QuestStats, {
  /**
   * The least a hit does
   */
  attackBase: Field.int32(),
  /**
   * The most a hit does
   */
  attackMax: Field.int32(),
  /**
   * The least defence
   */
  defenseBase: Field.int32(),
  /**
   * The most defence
   */
  defenseMax: Field.int32(),
}) {}
