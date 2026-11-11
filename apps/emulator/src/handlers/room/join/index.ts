import { inject, injectable } from '@needle-di/core'
import { on, type Session } from '@netifyjs/protocol'
import { TicketStore } from '@peck/cluster'
import {
  nodeOfShard,
  RoomManager,
  type RoomPlacement,
  shardOfRoom,
} from '@peck/game'
import {
  RoomJoinError,
  RoomJoinIncoming,
  RoomJoinOutgoing,
  RoomPropertiesOutgoing,
  RoomType,
} from '@peck/packets'
import { signedIn } from '@peck/plugins'
import { RoomJoinType } from '@peck/shared'

import { ClusterNode } from '../../../cluster/node/index.ts'
import { type Config } from '../../../config/index.ts'
import { GameClient } from '../../../clients/client/index.ts'
import { MinigameTables } from '../../minigame/tables/index.ts'
import { PartyVenues } from '../../party/venue/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { ConfigToken } from '../../../tokens/index.ts'

/**
 * Puts the player in a room
 * @class
 */
@injectable()
@signedIn
export class RoomJoinHandler {
  /**
   * The emulator config
   */
  private readonly config = inject<Config>(ConfigToken)

  /**
   * Every room and its instances
   */
  private readonly rooms = inject<RoomManager>(RoomManager)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * Tracks party rooms
   */
  private readonly venues = inject<PartyVenues>(PartyVenues)

  /**
   * Seats players at games
   */
  private readonly tables = inject<MinigameTables>(MinigameTables)

  /**
   * This node in the cluster
   */
  private readonly node = inject<ClusterNode>(ClusterNode)

  /**
   * The game tickets
   */
  private readonly tickets = inject<TicketStore>(TicketStore)

  /**
   * Joins a room
   * @param session who is moving
   * @param packet where they want to go
   */
  @on<RoomJoinIncoming>(RoomJoinIncoming)
  public async join(
    session: Session<GameClient>,
    packet: RoomJoinIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const player = client.playing
    const { avatar } = player
    if (!avatar) return

    const host = await this.elsewhere(client, packet.target)
    if (host !== null) {
      return client.send<RoomJoinOutgoing>(
        RoomJoinOutgoing.refused(packet.room, RoomJoinError.OtherNode, host),
      )
    }

    const from = player.roomId
    await this.tables.arrive(client)

    const placement = this.place(client, packet)
    if (!placement.room) {
      const error =
        placement.reason === 'full'
          ? RoomJoinError.Full
          : RoomJoinError.NoSuchRoom
      return client.send<RoomJoinOutgoing>(
        RoomJoinOutgoing.refused(packet.room, error),
      )
    }

    const { room } = placement
    await this.sessions.arrive(client, from)

    await client.send<RoomJoinOutgoing>(
      RoomJoinOutgoing.joinedRoom({
        name: room.name,
        id: room.id,
        users: room.size,
        capacity: room.capacity,
        displayName: room.template.sentName,
        displayNameId: room.template.nameId,
        perUserAvId: avatar.perUserId,
        activePetInvId:
          player.petOut(room.template.enviroType === 1)?.invId ?? 0,
        song: room.template.party?.song ?? 0,
        shard: shardOfRoom(room.name),
      }),
    )

    const party = this.venues.partyAt(room.template)
    await client.send<RoomPropertiesOutgoing>(
      RoomPropertiesOutgoing.of({
        room: room.id,
        pathName: room.template.name,
        environmentType: room.template.enviroType,
        roomType: party > 0 ? RoomType.Party : RoomType.Normal,
        secondaryDefId: party,
        roomDefId: room.template.defId,
      }),
    )
    await this.sessions.introduce(client)
  }

  /**
   * Sends the player to the node with their shard
   * @param client who is moving
   * @param target The room name
   * @returns The node's host, or null
   */
  private async elsewhere(
    client: GameClient,
    target: string,
  ): Promise<string | null> {
    const player = client.playing

    const shard = shardOfRoom(target)
    const nodeId = shard === null ? null : nodeOfShard(shard)
    if (shard === null || nodeId === null || this.rooms.owns(shard)) {
      return null
    }

    const node = await this.node.other(nodeId)
    if (!node || client.ticket === null || player.accountId === '') {
      return null
    }

    await this.tickets.transfer(client.ticket, {
      accountId: player.accountId,
      nodeId: node.id,
    })

    return node.host
  }

  /**
   * Places the player in a room
   * @param client who is being placed
   * @param packet The packet
   * @returns Where the player went
   */
  private place(client: GameClient, packet: RoomJoinIncoming): RoomPlacement {
    const player = client.playing
    const joinType = joinTypeOf(packet.joinType)

    const placement = this.rooms.join(player, packet.target, joinType)
    if (placement.room || placement.reason === 'full' || player.room) {
      return placement
    }

    return this.rooms.join(player, this.config.startRoom, RoomJoinType.Auto)
  }
}

/**
 * Reads the join type
 * @param joinType The join type
 * @returns The join type
 */
const joinTypeOf = (joinType: number): RoomJoinType =>
  joinType === RoomJoinType.DirectHalt || joinType === RoomJoinType.DirectSearch
    ? joinType
    : RoomJoinType.Auto
