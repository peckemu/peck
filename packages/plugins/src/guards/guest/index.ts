import { Guards } from '@netifyjs/protocol'

import { type Client } from '../../client/index.ts'

/**
 * Only lets the packet through before login
 */
export const guest = Guards.for<Client>().guard((session): string | null =>
  session.user?.authenticated === true ? 'Already logged in' : null,
)
