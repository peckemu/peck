import { inject, injectable } from '@needle-di/core'
import {
  type Channel,
  ServerBootstrap,
  type ServerChannel,
} from '@netifyjs/netify'
import { type PacketDispatcher, type TextCodec } from '@netifyjs/protocol'
import { SmartFoxProtocol } from '@peck/protocol'
import { type Logger } from '@peck/logger'
import { KeepAlive } from '@peck/shared'

import { type Config } from '../../config/index.ts'
import { type GameClient } from '../../clients/client/index.ts'
import { Router } from '../router/index.ts'
import { Watchdog } from '../watchdog/index.ts'
import { ConfigToken, LoggerToken } from '../../tokens/index.ts'

/**
 * The game's TCP server
 * @class
 */
@injectable()
export class Server {
  /**
   * Builds the dispatcher every connection shares
   */
  private readonly router = inject<Router>(Router)

  /**
   * Where startup and errors get logged
   */
  private readonly logger = inject<Logger>(LoggerToken)

  /**
   * Host, port and limits
   */
  private readonly config = inject<Config>(ConfigToken)

  /**
   * Reads and writes SmartFox frames
   */
  private readonly protocol = inject<SmartFoxProtocol>(SmartFoxProtocol)

  /**
   * The listening socket, or null
   */
  private channel: ServerChannel | null = null

  /**
   * Port it's listening on
   */
  public get port(): number {
    return this.channel?.port ?? this.config.port
  }

  /**
   * Starts taking connections
   */
  public async start(): Promise<void> {
    const { limits } = this.config

    this.channel = await new ServerBootstrap()
      .options({
        /**
         * Players allowed on at once
         */
        maxConnections: limits.maxConnections,
        /**
         * Players allowed from one address
         */
        maxConnectionsPerAddress: limits.maxConnectionsPerAddress,
      })
      .childOptions({
        /**
         * Hangs up on a client that goes quiet
         */
        idleTimeout: KeepAlive.TimeoutMs,
        /**
         * Logs channel trouble with the rest
         */
        logger: this.logger,
      })
      .childHandler((channel: Channel): void => {
        this.build(channel)
      })
      .bind({
        /**
         * Address to listen on
         */
        hostname: this.config.host,
        /**
         * Port to listen on
         */
        port: this.config.port,
      })

    this.logger.info({ host: this.config.host, port: this.port }, 'listening')
  }

  /**
   * Stops listening and closes every connection
   */
  public async stop(): Promise<void> {
    await this.channel?.close()
    this.channel = null
  }

  /**
   * Sets up one player's pipeline
   * @param channel the new connection
   */
  private build(channel: Channel): void {
    channel.pipeline
      .addLast<TextCodec>('smartfox', this.protocol.codec())
      .addLast<PacketDispatcher<GameClient>>('game', this.router.dispatcher())
      .addLast<Watchdog>('watchdog', new Watchdog())
  }
}
