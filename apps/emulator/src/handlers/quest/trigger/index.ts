import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { type Adventure, type AdventureActor } from '@peck/game'
import {
  QuestCrystalsOutgoing,
  QuestDeathOutgoing,
  QuestGiftsOutgoing,
  QuestTreasureIncoming,
  QuestTreasureOutgoing,
  QuestTriggerIncoming,
  TreasurePopup,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { QuestActorType, QuestPrizeKind } from '@peck/shared'

import { GameClient } from '../../../clients/client/index.ts'
import { QuestRunner } from '../runner/index.ts'

/**
 * Sets off an actor
 * @class
 */
@injectable()
@signedIn
export class QuestTriggerHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Answers the actor
   * @param session who set it off
   * @param packet the trigger
   */
  @on<QuestTriggerIncoming>(QuestTriggerIncoming)
  public async trigger(
    session: Session<GameClient>,
    packet: QuestTriggerIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    const actor = adventure?.actor(packet.actorId) ?? null
    if (!adventure || !actor) return

    const roomId = adventure.room?.id ?? packet.room
    const { giftActor, popupType, gifts } = adventure.template
    if (actor.actorId === giftActor && adventure.mayOpenGifts(player.gameId)) {
      await client.send<QuestGiftsOutgoing>(
        QuestGiftsOutgoing.of({
          room: roomId,
          count: gifts.length,
          popupType,
          gifts,
        }),
      )
    }

    switch (actor.template.type) {
      case QuestActorType.Treasure:
      case QuestActorType.DroppedTreasure:
        return this.treasure(client, adventure, actor, roomId)
      case QuestActorType.Pickup:
        return this.pickup(client, adventure, actor, roomId)
      default:
        return this.reward(client, adventure, actor)
    }
  }

  /**
   * Offers a treasure's prize
   * @param session The player's session
   * @param adventure The adventure
   * @param actor The treasure
   * @param roomId The adventure's room
   */
  private async treasure(
    session: GameClient,
    adventure: Adventure,
    actor: AdventureActor,
    roomId: number,
  ): Promise<void> {
    const gameId = session.player?.gameId ?? -1
    if (actor.claimed.has(gameId)) return

    const { prize, membersOnly } = actor.template
    if (!prize) {
      return session.send<QuestTreasureOutgoing>(
        QuestTreasureOutgoing.opened(roomId, actor.actorId),
      )
    }

    adventure.offer(gameId, actor.actorId, prize)
    await session.send<QuestTreasureOutgoing>(
      QuestTreasureOutgoing.of({
        room: roomId,
        actorId: actor.actorId,
        prize: prize.kind,
        value: prize.value,
        color: prize.color,
        popup: membersOnly ? TreasurePopup.Members : TreasurePopup.Plain,
      }),
    )
  }

  /**
   * Takes a pickup
   * @param session The player's session
   * @param adventure The adventure
   * @param actor The pickup
   * @param roomId The adventure's room
   */
  private async pickup(
    session: GameClient,
    adventure: Adventure,
    actor: AdventureActor,
    roomId: number,
  ): Promise<void> {
    const gameId = session.player?.gameId ?? -1
    if (actor.done) return

    actor.done = true
    await this.runner.tell(
      adventure,
      QuestDeathOutgoing.of({
        room: roomId,
        actorId: actor.actorId,
        damage: 0,
      }),
    )

    const { prize } = actor.template
    const amount = prize?.kind === QuestPrizeKind.Crystals ? prize.value : 1
    const crystals = adventure.gather(gameId, amount)
    if (crystals !== null) {
      await session.send<QuestCrystalsOutgoing>(
        QuestCrystalsOutgoing.of({ room: roomId, crystals }),
      )
    }

    await this.reward(session, adventure, actor)
  }

  /**
   * Gives an actor's experience once
   * @param session The player's session
   * @param adventure The adventure
   * @param actor The actor
   */
  private async reward(
    session: GameClient,
    adventure: Adventure,
    actor: AdventureActor,
  ): Promise<void> {
    const gameId = session.player?.gameId ?? -1
    if (actor.template.xp <= 0 || actor.claimed.has(gameId)) return

    actor.claimed.add(gameId)
    await this.runner.giveXp(
      session,
      adventure,
      actor.template.xp,
      actor.actorId,
    )
  }
}

/**
 * Keeps or turns down a treasure
 * @class
 */
@injectable()
@signedIn
export class QuestTreasureHandler {
  /**
   * Runs adventures
   */
  private readonly runner = inject<QuestRunner>(QuestRunner)

  /**
   * Gives the prize if kept
   * @param session who opened it
   * @param packet the chest and whether they keep it
   */
  @on<QuestTreasureIncoming>(QuestTreasureIncoming)
  public async treasure(
    session: Session<GameClient>,
    packet: QuestTreasureIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing

    const adventure = this.runner.playing(player.gameId)
    const prize = adventure?.answer(player.gameId, packet.actorId) ?? null
    if (!adventure || !prize || packet.keep !== 1) return

    const membersOnly = adventure.actor(packet.actorId)?.template.membersOnly
    if (membersOnly && !player.member) {
      client.log.info({ actorId: packet.actorId }, 'member treasure refused')
      return
    }

    await this.runner.award(client, adventure, prize)
  }
}
