import { inject, injectable } from '@needle-di/core'
import { Guards, on, type Session } from '@netifyjs/protocol'
import { TicketStore } from '@peck/cluster'
import {
  AccessRepository,
  AccountRepository,
  JamagramRepository,
  ModerationRepository,
  PlayerRepository,
} from '@peck/database'
import { MinigameCatalogue, ModerationRules, Player } from '@peck/game'
import {
  LoginIncoming,
  LoginResultOutgoing,
  MinigameInfoOutgoing,
  PetsUnlockedOutgoing,
  UserVariablesOutgoing,
} from '@peck/packets'
import { guest, keyed, PluginEvents } from '@peck/plugins'
import { can } from '@peck/permissions'
import { LoginStatus } from '@peck/shared'

import { BuddyService } from '../../../cluster/buddies/index.ts'
import { ClusterNode } from '../../../cluster/node/index.ts'
import { GameClient } from '../../../clients/client/index.ts'
import { TradeLists } from '../../trade/lists/index.ts'
import { ClientManager } from '../../../clients/manager/index.ts'
import { MasterpieceFrames } from '../../masterpiece/frames/index.ts'

/**
 * The zone the game logs in to
 */
const GAME_ZONE = 'sbiLogin'

/**
 * Logs a player in
 * @class
 */
@injectable()
@guest
@keyed
export class LoginHandler {
  /**
   * The game tickets
   */
  private readonly tickets = inject<TicketStore>(TicketStore)

  /**
   * The accounts
   */
  private readonly accounts = inject<AccountRepository>(AccountRepository)

  /**
   * Who may do what
   */
  private readonly access = inject<AccessRepository>(AccessRepository)

  /**
   * Keeps bans and mutes
   */
  private readonly moderation =
    inject<ModerationRepository>(ModerationRepository)

  /**
   * This emulator's place in the cluster
   */
  private readonly node = inject<ClusterNode>(ClusterNode)

  /**
   * Reads and writes players
   */
  private readonly players = inject<PlayerRepository>(PlayerRepository)

  /**
   * Keeps Jam-a-Grams
   */
  private readonly jamagrams = inject<JamagramRepository>(JamagramRepository)

  /**
   * Puts masterpieces on den items
   */
  private readonly frames = inject<MasterpieceFrames>(MasterpieceFrames)

  /**
   * Every open session
   */
  private readonly sessions = inject<ClientManager>(ClientManager)

  /**
   * The plugin events
   */
  private readonly events = inject<PluginEvents>(PluginEvents)

  /**
   * Buddies across the cluster
   */
  private readonly buddies = inject<BuddyService>(BuddyService)

  /**
   * Sends trade lists
   */
  private readonly tradeLists = inject<TradeLists>(TradeLists)

  /**
   * Every minigame
   */
  private readonly minigames = inject<MinigameCatalogue>(MinigameCatalogue)

  /**
   * Handles the login
   * @param session the new connection
   * @param packet their name and ticket
   */
  @Guards.limit(3, 10_000)
  @on<LoginIncoming>(LoginIncoming)
  public async login(
    session: Session<GameClient>,
    packet: LoginIncoming,
  ): Promise<void> {
    const client = GameClient.of(session)
    const { username, token } = packet

    const key = client.randomKey
    client.randomKey = null

    if (packet.zone !== GAME_ZONE || !packet.signedWith(key)) {
      return client.send<LoginResultOutgoing>(
        LoginResultOutgoing.failure('Login was not signed'),
      )
    }

    const accountId = await this.tickets.redeem(token, this.node.id)
    const account =
      accountId === null ? null : await this.accounts.byId(accountId)
    if (!account) {
      return client.send<LoginResultOutgoing>(
        LoginResultOutgoing.failure('Ticket has expired'),
      )
    }

    if (await this.moderation.active(account.id, 'ban')) {
      client.log.info({ accountId: account.id }, 'banned login refused')
      return client.send<LoginResultOutgoing>(
        LoginResultOutgoing.failure('Account is banned', LoginStatus.Banned),
      )
    }

    const player = await this.players.logIn(account, username)
    if (!player) {
      return client.send<LoginResultOutgoing>(
        LoginResultOutgoing.failure('Login was for another player'),
      )
    }
    if (client.closed) return

    /**
     * @sxip close any existing session for this player before creating a new one, big brain move to prevent duplicate logins
     * does burrow have this kind of big brain security? i doubt it ;)
     */
    await this.sessions.byPlayer(player.gameId)?.close()

    client.player = new Player(client.id, player)
    client.ticket = token
    const silenced = await this.staff(client.player)
    await this.frames.dress(client.player)
    client.log.info({ gameId: player.gameId }, 'logged in')

    await this.buddies.load(client.player)
    const online = await this.buddies.online(client.player)
    const unreadCards = await this.jamagrams.unread(player.gameId)
    const shown = Object.assign(player, {
      hasOnlineBuddies: online.size > 0,
      unreadCards,
      moderator: client.player.moderator,
      ...(silenced === null ? {} : { silenced }),
    })

    await client.send<LoginResultOutgoing>(
      LoginResultOutgoing.success(client.id, shown),
    )
    session.send(
      UserVariablesOutgoing.of({
        room: -1,
        userVars: player.variables ?? [],
      }),
    )
    session.send(
      PetsUnlockedOutgoing.of({
        room: -1,
        unlockedPets: player.unlockedPets,
      }),
    )
    await this.tradeLists.sendOwn(client)
    if (this.minigames.size > 0) {
      await client.send<MinigameInfoOutgoing>(
        MinigameInfoOutgoing.of({ room: -1, games: [...this.minigames] }),
      )
    }
    await this.events.emit('login', client)
  }

  /**
   * Loads the player's staff tools and mute
   * @param player The player
   * @returns The mute's minutes left, or null
   */
  private async staff(player: Player): Promise<number | null> {
    const actor = await this.access.actorOf(player.accountId)
    player.moderator = can(actor, 'players.moderate')
    player.invisible = player.moderator

    const mute = await this.moderation.active(player.accountId, 'mute')
    if (!mute) return null

    const ends = mute.expiresAt?.getTime() ?? null
    player.mutedUntil = ends ?? Infinity

    return ModerationRules.minutesLeft(ends)
  }
}
