import { type Token } from '@needle-di/core'
import { type Database, type Seed } from '@peck/database'
import { type Logger } from '@peck/logger'

import { type Command } from '../command/index.ts'
import { type PluginEvents } from '../events/index.ts'
import { type PacketMiddleware } from '@netifyjs/protocol'
import { type AnySmartFoxClass } from '@peck/protocol'

import { type Client, type Clients } from '../client/index.ts'
import { type HandlerClass } from '../handler/index.ts'

/**
 * A plugin context
 */
export type PluginContext = {
  /**
   * The plugin's logger
   */
  readonly log: Logger

  /**
   * The plugin events
   */
  readonly events: PluginEvents

  /**
   * Everyone connected to this node
   */
  readonly clients: Clients

  /**
   * The database
   */
  readonly database: Database

  /**
   * Gets from the container
   * @param token The token
   */
  get<T>(token: Token<T>): T
}

/**
 * A plugin
 * @class
 */
export abstract class Plugin {
  /**
   * The plugin's name
   */
  public abstract readonly name: string

  /**
   * The plugin's version
   */
  public abstract readonly version: string

  /**
   * The plugins it depends on
   */
  public readonly dependencies: readonly string[] = []

  /**
   * The migrations folder
   */
  public readonly migrations: string | null = null

  /**
   * Its seeds
   */
  public readonly seeds: readonly Seed[] = []

  /**
   * Its packet handlers
   */
  public readonly handlers: readonly HandlerClass[] = []

  /**
   * Packets it reads from clients
   */
  public readonly packets: readonly AnySmartFoxClass[] = []

  /**
   * Its middleware
   */
  public readonly middleware: readonly PacketMiddleware<Client>[] = []

  /**
   * Its console commands
   */
  public readonly commands: readonly Command[] = []

  /**
   * Sets up the plugin
   * @param _context The plugin context
   */
  public setup(_context: PluginContext): void | Promise<void> {
    return
  }

  /**
   * Stops the plugin
   * @param _context The plugin context
   */
  public stop(_context: PluginContext): void | Promise<void> {
    return
  }
}
