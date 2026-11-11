import { Hono } from 'hono'

import { validate } from '../../../middleware/index.ts'
import { eventsQuerySchema } from '../schemas/index.ts'
import { EventService } from '../services/index.ts'
import { eventView } from '../views/index.ts'
import { type Context } from '../../../types/index.ts'

/**
 * Everything under /events
 */
export const eventsRouter = new Hono<Context>().get(
  '/',
  validate('query', eventsQuerySchema),
  async (c) => {
    const { limit } = c.req.valid('query')

    const events = c.get('container').get<EventService>(EventService)
    const upcoming = await events.upcoming(limit, Date.now())

    return c.json({ data: upcoming.map(eventView) })
  },
)
