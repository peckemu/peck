import { InjectionToken } from '@needle-di/core'
import { type ClusterStore } from '@peck/cluster'
import { type HandlerClass } from '@peck/plugins'

import { type Config } from '../config/index.ts'

/**
 * The emulator config
 */
export const ConfigToken = new InjectionToken<Config>('Config')

/**
 * The cluster store
 */
export const ClusterStoreToken = new InjectionToken<ClusterStore>(
  'ClusterStore',
)

export { DatabaseToken, LoggerToken, RedisToken } from '@peck/plugins'

/**
 * Every packet handler class, plugins' included
 */
export const HandlersToken = new InjectionToken<readonly HandlerClass[]>(
  'Handlers',
)
