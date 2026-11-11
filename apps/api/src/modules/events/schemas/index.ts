import { z } from 'zod'

/**
 * How many events to read
 */
export const eventsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(30).default(6),
})
