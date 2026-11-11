import { type AnySmartFoxClass, SmartFoxProtocol } from '@peck/protocol'

import * as incoming from '../incoming/index.ts'

/**
 * Every packet the client can send
 */
export const INCOMING: readonly AnySmartFoxClass[] = (
  Object.values(incoming) as unknown[]
).filter((value: unknown): value is AnySmartFoxClass =>
  SmartFoxProtocol.isClass(value),
)
