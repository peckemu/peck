import { Guards } from '@netifyjs/protocol'

import { type Client } from '../../client/index.ts'

/**
 * Needs the login key sent first
 */
export const keyed = Guards.for<Client>().guard((session): string | null =>
  (session.user?.randomKey ?? null) === null ? 'No login key' : null,
)
