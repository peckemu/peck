import { type Player } from '@peck/game'
import { type OutgoingPacket } from '@peck/protocol'
import { type Logger } from '@peck/logger'

/**
 * A player's connection
 */
export type Client = {
  /**
   * The session's id
   */
  readonly id: number

  /**
   * The logged in player
   */
  player: Player | null

  /**
   * The login key
   */
  randomKey: string | null

  /**
   * Whether the player has logged in
   */
  readonly authenticated: boolean

  /**
   * Whether the connection has closed
   */
  readonly closed: boolean

  /**
   * The session's logger
   */
  readonly log: Logger

  /**
   * Sends a packet
   * @param packet The packet
   */
  send<T extends OutgoingPacket>(packet: T): Promise<void>

  /**
   * Closes the connection
   */
  close(): Promise<void>
}

/**
 * Every open session
 */
export type Clients = Iterable<Client> & {
  /**
   * The number of open sessions
   */
  readonly size: number

  /**
   * Finds a session by id
   * @param id The session id
   */
  get(id: number): Client | null

  /**
   * Finds a player's session
   * @param gameId The player's id
   */
  byPlayer(gameId: number): Client | null

  /**
   * Lists the sessions in a room
   * @param roomId The room id
   */
  inRoom(roomId: number): Client[]

  /**
   * Sends a packet to everyone in a room
   * @param roomId The room id
   * @param packet The packet
   * @param except A session to leave out
   */
  broadcast<T extends OutgoingPacket>(
    roomId: number,
    packet: T,
    except?: Client,
  ): Promise<void>
}
