import { inject, injectable } from '@needle-di/core'
import {
  Blocked,
  Closed,
  on,
  Opened,
  type Session,
  when,
} from '@netifyjs/protocol'
import { PolicyRequest, SmartFoxProtocol } from '@peck/protocol'

import { type GameClient } from '../../clients/client/index.ts'
import { ClientManager } from '../../clients/manager/index.ts'
import { type Config } from '../../config/index.ts'
import { ConfigToken } from '../../tokens/index.ts'
import { Connection } from '../connection/index.ts'
import { RateLimiter } from '../limiter/index.ts'

/**
 * Lets clients in, keeps an eye on them and lets them go
 * @class
 */
@injectable()
export class Gate {
  /**
   * Everyone connected
   */
  private readonly clients = inject<ClientManager>(ClientManager)

  /**
   * Login timeout, rate and refusal limits
   */
  private readonly config = inject<Config>(ConfigToken)

  /**
   * Opens a client for the new connection and starts the login clock
   * @param session the new connection
   */
  @when<Opened>(Opened)
  public opened(session: Session<GameClient>): void {
    const { limits } = this.config
    const client = this.clients.open(new Connection(session.channel))
    client.limiter = new RateLimiter(limits.packetRate, limits.packetBurst)
    client.loginTimer = setTimeout(() => {
      if (!client.authenticated) {
        void Gate.drop(client, 'did not log in in time')
      }
    }, limits.loginTimeoutMs)

    session.user = client
  }

  /**
   * Forgets a closed client
   * @param session the closed connection
   */
  @when<Closed>(Closed)
  public closed(session: Session<GameClient>): void {
    const client = session.user
    if (client === null) return

    if (client.loginTimer) clearTimeout(client.loginTimer)
    this.clients.remove(client)
    session.user = null
  }

  /**
   * Counts a packet a guard turned down and drops repeat offenders
   * @param session who sent it
   * @param _event what was refused and why
   */
  @when<Blocked>(Blocked)
  public async blocked(
    session: Session<GameClient>,
    _event: Blocked,
  ): Promise<void> {
    const client = session.user
    if (client === null) return

    client.refused += 1
    if (client.refused > this.config.limits.maxRefused) {
      await Gate.drop(client, 'sent too many refused packets')
    }
  }

  /**
   * Answers the Flash socket policy request
   * @param session who asked
   */
  @on<PolicyRequest>(PolicyRequest)
  public policy(session: Session<GameClient>): void {
    session.send(SmartFoxProtocol.policy)
  }

  /**
   * Logs why and hangs up
   * @param client who broke the rules
   * @param reason what they did
   * @param error what was behind it
   */
  public static async drop(
    client: GameClient,
    reason: string,
    error?: unknown,
  ): Promise<void> {
    client.log.warn({ reason, err: error }, 'dropped')
    await client.close()
  }
}
