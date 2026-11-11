import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import {
  validate,
  withAuth,
  withPermission,
} from '../../../middleware/index.ts'
import { MOST_BYTES } from '../../masterpieces/images/index.ts'
import {
  accountIdSchema,
  badgeIdSchema,
  badgeSchema,
  grantSchema,
  holderPathSchema,
  iconNameSchema,
  iconSchema,
  usernameSchema,
} from '../schemas/index.ts'
import { BadgeService } from '../services/index.ts'
import { badgeView, heldView, holderView } from '../views/index.ts'
import { type Context } from '../../../types/index.ts'

/**
 * Room for the rest of the form in bytes
 */
const FORM_BYTES = 16 * 1024

/**
 * Everything under /badges
 */
export const badgesRouter = new Hono<Context>()
  .get('/', async (c) => {
    const badges = c.get('container').get<BadgeService>(BadgeService)
    const listed = await badges.list(false)

    return c.json({ data: listed.map(badgeView) })
  })
  .get('/all', withAuth, withPermission('badges.manage'), async (c) => {
    const badges = c.get('container').get<BadgeService>(BadgeService)
    const listed = await badges.list(true)

    return c.json({ data: listed.map(badgeView) })
  })
  .get('/icons/:name', validate('param', iconNameSchema), async (c) => {
    const { name } = c.req.valid('param')

    const badges = c.get('container').get<BadgeService>(BadgeService)
    const icon = await badges.icon(name)
    if (!icon) {
      return c.json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, 404)
    }

    return c.body(icon.file.stream(), 200, {
      'Content-Type': icon.type,
      'Cache-Control': 'public, max-age=31536000, immutable',
    })
  })
  .get('/accounts/:id', validate('param', accountIdSchema), async (c) => {
    const { id } = c.req.valid('param')

    const badges = c.get('container').get<BadgeService>(BadgeService)
    const held = await badges.heldBy(id)

    return c.json({ data: held.map(heldView) })
  })
  .get('/users/:username', validate('param', usernameSchema), async (c) => {
    const { username } = c.req.valid('param')

    const badges = c.get('container').get<BadgeService>(BadgeService)
    const held = await badges.heldByName(username)

    return c.json({ data: held.map(heldView) })
  })
  .post(
    '/',
    withAuth,
    withPermission('badges.manage'),
    validate('json', badgeSchema),
    async (c) => {
      const input = c.req.valid('json')

      const badges = c.get('container').get<BadgeService>(BadgeService)
      const badge = await badges.create(c.get('access').accountId, input)

      return c.json(badgeView(badge), 201)
    },
  )
  .put(
    '/:id',
    withAuth,
    withPermission('badges.manage'),
    validate('param', badgeIdSchema),
    validate('json', badgeSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const input = c.req.valid('json')

      const badges = c.get('container').get<BadgeService>(BadgeService)
      const badge = await badges.update(c.get('access').accountId, id, input)

      return c.json(badgeView(badge))
    },
  )
  .delete(
    '/:id',
    withAuth,
    withPermission('badges.manage'),
    validate('param', badgeIdSchema),
    async (c) => {
      const { id } = c.req.valid('param')

      const badges = c.get('container').get<BadgeService>(BadgeService)
      await badges.remove(c.get('access').accountId, id)

      return c.body(null, 204)
    },
  )
  .put(
    '/:id/icon',
    withAuth,
    withPermission('badges.manage'),
    bodyLimit({
      maxSize: MOST_BYTES + FORM_BYTES,
      onError: (c) =>
        c.json(
          { error: { code: 'INVALID', message: 'Icon is too large' } },
          413,
        ),
    }),
    validate('param', badgeIdSchema),
    validate('form', iconSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const { icon } = c.req.valid('form')

      const bytes = new Uint8Array(await icon.arrayBuffer())

      const badges = c.get('container').get<BadgeService>(BadgeService)
      const badge = await badges.setIcon(c.get('access').accountId, id, bytes)

      return c.json(badgeView(badge))
    },
  )
  .get(
    '/:id/holders',
    withAuth,
    withPermission('badges.grant'),
    validate('param', badgeIdSchema),
    async (c) => {
      const { id } = c.req.valid('param')

      const badges = c.get('container').get<BadgeService>(BadgeService)
      const holders = await badges.holders(id)

      return c.json({ data: holders.map(holderView) })
    },
  )
  .post(
    '/:id/holders',
    withAuth,
    withPermission('badges.grant'),
    validate('param', badgeIdSchema),
    validate('json', grantSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const { accountId, note } = c.req.valid('json')

      const badges = c.get('container').get<BadgeService>(BadgeService)
      await badges.grant(c.get('access').accountId, id, accountId, note)

      return c.body(null, 204)
    },
  )
  .delete(
    '/:id/holders/:accountId',
    withAuth,
    withPermission('badges.grant'),
    validate('param', holderPathSchema),
    async (c) => {
      const { id, accountId } = c.req.valid('param')

      const badges = c.get('container').get<BadgeService>(BadgeService)
      await badges.revoke(c.get('access').accountId, id, accountId)

      return c.body(null, 204)
    },
  )
