import { Container, inject, injectable } from '@needle-di/core'
import { PacketDispatcher, Routes } from '@netifyjs/protocol'
import { type HandlerClass, PluginHost } from '@peck/plugins'

import { type GameClient } from '../../clients/client/index.ts'
import { HandlersToken } from '../../tokens/index.ts'
import { Gate } from '../gate/index.ts'

/**
 * Builds the one dispatcher every connection shares
 * @class
 */
@injectable()
export class Router {
  /**
   * Makes each handler with what it needs
   */
  private readonly container = inject<Container>(Container)

  /**
   * Every handler class to route to
   */
  private readonly handlers = inject<readonly HandlerClass[]>(HandlersToken)

  /**
   * Plugins and their middleware
   */
  private readonly plugins = inject<PluginHost>(PluginHost)

  /**
   * The built dispatcher, or null
   */
  private built: PacketDispatcher<GameClient> | null = null

  /**
   * Peck's handlers and the plugins', minus any a plugin takes over
   * @param core Peck's own handler classes
   * @param plugins the plugins' handler classes
   */
  public static merge(
    core: readonly HandlerClass[],
    plugins: readonly HandlerClass[],
  ): HandlerClass[] {
    const taken = new Set<unknown>(
      plugins
        .filter((type: HandlerClass): boolean => type.replaces === true)
        .flatMap((type: HandlerClass): unknown[] => Router.routed(type)),
    )

    const kept = core.filter(
      (type: HandlerClass): boolean =>
        !Router.routed(type).some((packet: unknown): boolean =>
          taken.has(packet),
        ),
    )
    return [...kept, ...plugins]
  }

  /**
   * The dispatcher, built the first time it's asked for
   */
  public dispatcher(): PacketDispatcher<GameClient> {
    this.built ??= this.build()
    return this.built
  }

  /**
   * Adds the gate, middleware and every handler
   */
  private build(): PacketDispatcher<GameClient> {
    const dispatcher = PacketDispatcher.of<GameClient>()
      .use(async (context, next): Promise<void> => {
        const client = context.session.user
        if (client === null) return

        client.touch()
        if (client.limiter !== null && !client.limiter.take()) {
          await Gate.drop(client, 'sent too many packets')
          return
        }

        await next()
      })
      .add<Gate>(this.container.get<Gate>(Gate))

    for (const middleware of this.plugins.middleware) dispatcher.use(middleware)

    for (const type of this.handlers) {
      dispatcher.add<object>(this.container.get<object>(type))
    }

    return dispatcher
  }

  /**
   * Packet classes a handler class routes
   * @param type the handler class
   */
  private static routed(type: HandlerClass): unknown[] {
    const packets: unknown[] = []
    let prototype: unknown = type.prototype
    while (typeof prototype === 'object' && prototype !== null) {
      for (const name of Object.getOwnPropertyNames(prototype)) {
        const method: unknown = Object.getOwnPropertyDescriptor(
          prototype,
          name,
        )?.value
        const route = Routes.shared.find(method)
        if (route !== null && !route.event) packets.push(route.type)
      }

      prototype = Object.getPrototypeOf(prototype)
    }

    return packets
  }
}
