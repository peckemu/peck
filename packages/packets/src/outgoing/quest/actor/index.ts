import { Field, Packet } from '@netifyjs/protocol'
import { QuestActorType, QuestPrizeKind } from '@peck/shared'

import { SmartFox } from '@peck/protocol'

import { unsigned } from '../../unsigned/index.ts'
import { Outgoing } from '../../headers/index.ts'
import { type ShownPrize } from '../prize/index.ts'

/**
 * What a dropped treasure holds
 * @class
 */
export class SpawnedTreasure extends Packet.of({
  /**
   * What the prize is
   */
  kind: Field.int32(),
  /**
   * The item or the amount
   */
  value: Field.int32(),
  /**
   * The clothing colour, or null
   */
  color: Field.default(Field.optional(unsigned), null),
}) {}

/**
 * An actor appears
 * @class
 */
export class QuestSpawnOutgoing extends SmartFox.xt(Outgoing.QuestSpawn, {
  /**
   * The actor it came from
   */
  spawnedFrom: Field.string(),
  /**
   * The new actor
   */
  actorId: Field.string(),
  /**
   * Its type
   */
  type: Field.int32(),
  /**
   * Its definition
   */
  defId: Field.int32(),
  /**
   * What it holds
   */
  treasure: Field.packet(SpawnedTreasure),
}) {
  /**
   * Drops a treasure
   * @param room The target room
   * @param spawnedFrom The actor that dropped it
   * @param actorId The treasure
   * @param prize What it holds
   * @returns The packet
   */
  public static treasure(
    room: number,
    spawnedFrom: string,
    actorId: string,
    prize: ShownPrize,
  ): QuestSpawnOutgoing {
    const clothing = prize.kind === QuestPrizeKind.Clothing

    return new QuestSpawnOutgoing({
      room,
      spawnedFrom,
      actorId,
      type: QuestActorType.DroppedTreasure,
      defId: clothing ? prize.value : 0,
      treasure: SpawnedTreasure.of({
        kind: prize.kind,
        value: prize.value,
        color: clothing ? prize.color : null,
      }),
    })
  }
}

/**
 * An actor moved
 * @class
 */
export class QuestPositionOutgoing extends SmartFox.xt(Outgoing.QuestPosition, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * Where across
   */
  x: Field.int32(),
  /**
   * Where down
   */
  y: Field.int32(),
  /**
   * How fast it walks
   */
  velocity: Field.int32(),
  /**
   * What it seeks
   */
  seekType: Field.int32(),
  /**
   * The nearest player across
   */
  nearestX: Field.int32(),
  /**
   * The nearest player down
   */
  nearestY: Field.int32(),
}) {}

/**
 * An actor seeks
 * @class
 */
export class QuestSeekOutgoing extends SmartFox.xt(Outgoing.QuestSeek, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * What it seeks
   */
  seekType: Field.int32(),
  /**
   * The player who asked
   */
  userId: Field.int32(),
}) {}

/**
 * An actor was hit
 * @class
 */
export class QuestActorHealthOutgoing extends SmartFox.xt(
  Outgoing.QuestActorHealth,
  {
    /**
     * The actor
     */
    actorId: Field.string(),
    /**
     * Its health, or -1
     */
    healthPercent: Field.int32(),
    /**
     * The damage, or null
     */
    damage: Field.default(Field.optional(Field.int32()), null),
    /**
     * Whether it was fierce, or null
     */
    fierce: Field.default(Field.optional(Field.boolean()), null),
  },
) {
  /**
   * Says an actor was hit
   * @param room The target room
   * @param actorId The actor
   * @param healthPercent Its health
   * @param damage The damage
   * @param fierce Whether it was fierce
   * @returns The packet
   */
  public static hit(
    room: number,
    actorId: string,
    healthPercent: number,
    damage: number,
    fierce: boolean,
  ): QuestActorHealthOutgoing {
    return QuestActorHealthOutgoing.of({
      room,
      actorId,
      healthPercent,
      damage,
      fierce,
    })
  }

  /**
   * Says an attack missed
   * @param room The target room
   * @param actorId The actor
   * @returns The packet
   */
  public static missed(
    room: number,
    actorId: string,
  ): QuestActorHealthOutgoing {
    return QuestActorHealthOutgoing.of({
      room,
      actorId,
      healthPercent: -1,
    })
  }
}

/**
 * An actor was defeated
 * @class
 */
export class QuestDeathOutgoing extends SmartFox.xt(Outgoing.QuestDeath, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * The damage dealt
   */
  damage: Field.int32(),
  /**
   * Whether it moves first
   */
  moved: Field.default(Field.boolean(), false),
  /**
   * Where across
   */
  x: Field.default(Field.int32(), 0),
  /**
   * Where down
   */
  y: Field.default(Field.int32(), 0),
  /**
   * The actor put there, or empty
   */
  otherActorId: Field.default(Field.string(), ''),
}) {}

/**
 * An actor came back
 * @class
 */
export class QuestRestoreOutgoing extends SmartFox.xt(Outgoing.QuestRestore, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * Its health
   */
  healthPercent: Field.int32(),
}) {}

/**
 * An actor's animation changes
 * @class
 */
export class QuestSwfStateOutgoing extends SmartFox.xt(Outgoing.QuestSwfState, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * The animation state
   */
  swfState: Field.string(),
}) {}

/**
 * An actor walks another path
 * @class
 */
export class QuestPathOutgoing extends SmartFox.xt(Outgoing.QuestPath, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * The path
   */
  pathName: Field.string(),
}) {}

/**
 * An actor's icon shows or hides
 * @class
 */
export class QuestIconOutgoing extends SmartFox.xt(Outgoing.QuestIcon, {
  /**
   * The actor
   */
  actorId: Field.string(),
  /**
   * Whether it shows
   */
  showing: Field.int32(),
}) {}

/**
 * A volume's progress
 * @class
 */
export class QuestVolumeOutgoing extends SmartFox.xt(Outgoing.QuestVolume, {
  /**
   * The volume
   */
  actorId: Field.string(),
  /**
   * Its progress
   */
  progress: Field.int32(),
}) {}

/**
 * A torch is lit or put out
 * @class
 */
export class QuestTorchOutgoing extends SmartFox.xt(Outgoing.QuestTorch, {
  /**
   * An actor 0 or a player 1
   */
  target: Field.int32(),
  /**
   * Whether it is lit
   */
  lit: Field.boolean(),
  /**
   * The actor holding it, or null
   */
  actorId: Field.default(Field.optional(Field.string()), null),
  /**
   * The player's session id, or null
   */
  userId: Field.default(Field.optional(Field.int32()), null),
}) {
  /**
   * Lights or puts out an actor's torch
   * @param room The target room
   * @param actorId The actor
   * @param lit Whether it is lit
   * @returns The packet
   */
  public static actor(
    room: number,
    actorId: string,
    lit: boolean,
  ): QuestTorchOutgoing {
    return QuestTorchOutgoing.of({
      room,
      target: 0,
      lit,
      actorId,
    })
  }

  /**
   * Lights or puts out a player's torch
   * @param room The target room
   * @param userId The player's session id
   * @param lit Whether it is lit
   * @returns The packet
   */
  public static player(
    room: number,
    userId: number,
    lit: boolean,
  ): QuestTorchOutgoing {
    return QuestTorchOutgoing.of({
      room,
      target: 1,
      lit,
      userId,
    })
  }
}
