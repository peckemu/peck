import { type Player } from '@peck/game'
import { type Logger } from '@peck/logger'
import { type Client } from '@peck/plugins'
import { EncoderError } from '@netifyjs/netify'
import { type Session } from '@netifyjs/protocol'
import { type OutgoingPacket, type SmartFoxProtocol } from '@peck/protocol'

import { type RateLimiter } from '../../network/limiter/index.ts'
import { type Transport } from '../../network/transport/index.ts'

/**
 * A player on a connection
 * @class
 */
export class GameClient implements Client {
  /**
   * The session id
   */
  public readonly id: number

  /**
   * The logged in player
   */
  public player: Player | null = null

  /**
   * The login key
   */
  public randomKey: string | null = null

  /**
   * The ticket it logged in with
   */
  public ticket: string | null = null

  /**
   * The last activity
   */
  public lastSeen = Date.now()

  /**
   * Packets refused by a guard so far
   */
  public refused = 0

  /**
   * Stops one client flooding the server, or null
   */
  public limiter: RateLimiter | null = null

  /**
   * Hangs up on a client that never logs in, or null
   */
  public loginTimer: Timer | null = null

  /**
   * The session's logger
   */
  public readonly log: Logger

  /**
   * The connection the session sends over
   */
  private readonly transport: Transport

  /**
   * Writes packets as SmartFox frames
   */
  private readonly protocol: SmartFoxProtocol

  /**
   * @param id the session's number
   * @param transport the connection to send over
   * @param log where its logs go
   * @param protocol writes its packets as frames
   */
  public constructor(
    id: number,
    transport: Transport,
    log: Logger,
    protocol: SmartFoxProtocol,
  ) {
    this.id = id
    this.transport = transport
    this.log = log
    this.protocol = protocol
  }

  /**
   * The client on a Netify session
   * @param session the connection a handler was given
   */
  public static of(session: Session<GameClient>): GameClient {
    const client = session.user
    if (client === null) throw new Error('Client is missing')

    return client
  }

  /**
   * The logged in player
   */
  public get playing(): Player {
    if (this.player === null) throw new Error('Not logged in')

    return this.player
  }

  /**
   * Whether the player has logged in
   */
  public get authenticated(): boolean {
    return this.player !== null
  }

  /**
   * Whether the player's connection has closed
   * @returns Whether it is closed
   */
  public get closed(): boolean {
    return this.transport.closed
  }

  /**
   * The player's address
   * @returns The remote address
   */
  public get remoteAddress(): string {
    return this.transport.remoteAddress
  }

  /**
   * Sends a packet to the player
   * @param packet The packet
   * @returns Once it is written
   */
  public send<T extends OutgoingPacket>(packet: T): Promise<void> {
    const frame = this.protocol.text(packet)
    if (frame === null) throw new EncoderError('Packet has no SmartFox format')

    return this.transport.send(frame)
  }

  /**
   * Sends a written frame
   * @param frame The frame
   * @returns Once it is written
   */
  public write(frame: string): Promise<void> {
    return this.transport.send(frame)
  }

  /**
   * Refreshes a player's presence
   */
  public touch(): void {
    this.lastSeen = Date.now()
  }

  /**
   * Closes the connection
   * @returns Once it is closed
   */
  public close(): Promise<void> {
    return this.transport.close()
  }
}
