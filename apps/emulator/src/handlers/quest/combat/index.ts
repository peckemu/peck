import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { HEAL, PHANTOM_DAMAGE, PLAYER_DAMAGE } from '@peck/game'
import {
  QuestAttackIncoming,
  QuestAttackOutgoing,
  QuestBeamZapIncoming,
  QuestBeamZapOutgoing,
  QuestDestructibleIncoming,
  QuestHealIncoming,
  QuestHitIncoming,
  QuestPhantomZapIncoming,
  QuestPhantomZapOutgoing,
  QuestRespawnIncoming,
  QuestRespawnOutgoing,
  QuestRespawnedOutgoing,
  QuestSwipeIncoming,
  QuestSwipeOutgoing,
  QuestThrowIncoming,
  QuestThrowOutgoing,
  percentOf,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * The weapon of a runaway phantom caught
 */
const CAUGHT = -1

/**
 * More than any actor's health
 */
const ALL_HEALTH = 1_000_000

/**
 * Hurts the player and tells everyone
 * @param runner Runs adventures
 * @param client who got hurt
 * @param damage The damage
 */
const hurt = async (
  runner: QuestRunner,
  client: GameClient,
  damage: number,
): Promise<void> => {
  const player = client.playing

  const adventure = runner.playing(player.gameId)
  const adventurer = adventure?.hurt(player.gameId, damage) ?? null
  if (!adventure || !adventurer) return

  await runner.tellHealth(adventure, adventurer, -damage)
}

/**
 * Says something was hit
 * @class
 */
@injectable()
@signedIn
export class QuestHitHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Hurts the actor or the player
   * @param session who landed it
   * @param packet what got hit
   */
  @on<QuestHitIncoming>(QuestHitIncoming)
  public async hit(
    session: Session<GameClient>,
    packet: QuestHitIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    if (packet.actorId === '' || packet.playerHit === 1) {
      return hurt(this.runner, client, PHANTOM_DAMAGE)
    }

    const adventure = this.runner.playing(player.gameId)
    if (!adventure) return

    const damage = packet.weaponDefId === CAUGHT ? ALL_HEALTH : PLAYER_DAMAGE
    await this.runner.strike(adventure, packet.actorId, damage, client)
  }
}

/**
 * Says a phantom attacks a player
 * @class
 */
@injectable()
@signedIn
export class QuestAttackHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Tells the others about the attack
   * @param session the attacker
   * @param packet the attack
   */
  @on<QuestAttackIncoming>(QuestAttackIncoming)
  public async attack(
    session: Session<GameClient>,
    packet: QuestAttackIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure?.actor(packet.actorId)) return

    const attack = QuestAttackOutgoing.of({
      room: adventure.room?.id ?? packet.room,
      actorId: packet.actorId,
      userId: packet.userId,
      weaponDefId: packet.weaponDefId,
      color: packet.color,
    })
    await this.runner.tell(adventure, attack, player.gameId)
  }
}

/**
 * Says a beam caught the player
 * @class
 */
@injectable()
@signedIn
export class QuestBeamZapHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Plays the zap and hurts the player
   * @param session who got zapped
   * @param packet the zap
   */
  @on<QuestBeamZapIncoming>(QuestBeamZapIncoming)
  public async beamZap(
    session: Session<GameClient>,
    packet: QuestBeamZapIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure?.actor(packet.actorId)) return

    await this.runner.tell(
      adventure,
      QuestBeamZapOutgoing.of({
        room: adventure.room?.id ?? packet.room,
        actorId: packet.actorId,
        userId: player.id,
      }),
    )
    await hurt(this.runner, client, PHANTOM_DAMAGE)
  }
}

/**
 * Says a phantom caught the player
 * @class
 */
@injectable()
@signedIn
export class QuestPhantomZapHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Plays the zap and hurts the player
   * @param session who got zapped
   * @param packet the zap
   */
  @on<QuestPhantomZapIncoming>(QuestPhantomZapIncoming)
  public async phantomZap(
    session: Session<GameClient>,
    packet: QuestPhantomZapIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure) return

    await this.runner.tell(
      adventure,
      QuestPhantomZapOutgoing.of({
        room: adventure.room?.id ?? packet.room,
        actorId: packet.actorId,
        userId: player.id,
      }),
    )
    await hurt(this.runner, client, PHANTOM_DAMAGE)
  }
}

/**
 * Says a phantom hit a destructible
 * @class
 */
@injectable()
@signedIn
export class QuestDestructibleHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Hurts the destructible
   * @param session who hit it
   * @param packet the destructible and the damage
   */
  @on<QuestDestructibleIncoming>(QuestDestructibleIncoming)
  public async destroy(
    session: Session<GameClient>,
    packet: QuestDestructibleIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const adventure = this.runner.playing(client.playing.gameId)
    if (!adventure?.actor(packet.phantomActorId)) return

    await this.runner.strike(
      adventure,
      packet.destructibleActorId,
      PHANTOM_DAMAGE,
      null,
    )
  }
}

/**
 * Says a heal landed
 * @class
 */
@injectable()
@signedIn
export class QuestHealHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Heals the player
   * @param session who is healing
   * @param packet the heal
   */
  @on<QuestHealIncoming>(QuestHealIncoming)
  public async heal(
    session: Session<GameClient>,
    packet: QuestHealIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const adventure = this.runner.playing(client.playing.gameId)
    const healed = adventure?.byUser(packet.userId) ?? null
    if (!adventure || !healed) return

    const given = adventure.heal(healed.gameId, HEAL)
    if (given > 0) await this.runner.tellHealth(adventure, healed, given)
  }
}

/**
 * Throws a weapon
 * @class
 */
@injectable()
@signedIn
export class QuestThrowHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Shows the others the throw
   * @param session the thrower
   * @param packet what was thrown
   */
  @on<QuestThrowIncoming>(QuestThrowIncoming)
  public async throw(
    session: Session<GameClient>,
    packet: QuestThrowIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure) return

    const thrown = QuestThrowOutgoing.of({
      room: adventure.room?.id ?? packet.room,
      weaponDefId: packet.weaponDefId,
      x: packet.x,
      y: packet.y,
      userId: player.id,
      color: packet.color,
    })
    await this.runner.tell(adventure, thrown, player.gameId)
  }
}

/**
 * Swings a weapon
 * @class
 */
@injectable()
@signedIn
export class QuestSwipeHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Shows the others the swing
   * @param session who swung
   * @param packet the swing
   */
  @on<QuestSwipeIncoming>(QuestSwipeIncoming)
  public async swipe(
    session: Session<GameClient>,
    packet: QuestSwipeIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    if (!adventure) return

    const swung = QuestSwipeOutgoing.of({
      room: adventure.room?.id ?? packet.room,
      weaponDefId: packet.weaponDefId,
      x: packet.x,
      y: packet.y,
      userId: player.id,
      color: packet.color,
    })
    await this.runner.tell(adventure, swung, player.gameId)
  }
}

/**
 * Asks to come back
 * @class
 */
@injectable()
@signedIn
export class QuestRespawnHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Brings the player back
   * @param session who died
   * @param packet where they come back
   */
  @on<QuestRespawnIncoming>(QuestRespawnIncoming)
  public async respawn(
    session: Session<GameClient>,
    packet: QuestRespawnIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    const revived = adventure?.revive(player.gameId) ?? null
    if (!adventure || !revived) return

    const roomId = adventure.room?.id ?? packet.room
    player.position = { x: packet.x, y: packet.y }
    await client.send<QuestRespawnOutgoing>(
      QuestRespawnOutgoing.of({ room: roomId }),
    )
    await this.runner.tell(
      adventure,
      QuestRespawnedOutgoing.of({
        room: roomId,
        userId: player.id,
        healthPercent: percentOf(revived.health, revived.health),
        change: revived.health,
        health: revived.health,
        maxHealth: revived.health,
        x: packet.x,
        y: packet.y,
      }),
    )
  }
}
