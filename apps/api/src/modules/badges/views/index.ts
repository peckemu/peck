import { type Badge, type BadgeHolding, type HeldBadge } from '@peck/database'

/**
 * A badge as the API shows it
 */
export type BadgeView = {
  /**
   * Badge id
   */
  readonly id: string

  /**
   * Lowercase slug
   */
  readonly key: string

  /**
   * What players see it called
   */
  readonly name: string

  /**
   * What it was given for
   */
  readonly description: string

  /**
   * Path to its picture, or null
   */
  readonly icon: string | null

  /**
   * Hex colour like #a1b2c3
   */
  readonly color: string

  /**
   * Where it sits in lists
   */
  readonly position: number

  /**
   * Kept off public pages
   */
  readonly hidden: boolean

  /**
   * When it was made
   */
  readonly createdAt: string

  /**
   * When it last changed
   */
  readonly updatedAt: string
}

/**
 * A badge on someone's profile
 */
export type HeldView = {
  /**
   * The badge itself
   */
  readonly badge: BadgeView

  /**
   * When they got it
   */
  readonly grantedAt: string
}

/**
 * Someone holding a badge, for staff
 */
export type HolderView = {
  /**
   * Their account id
   */
  readonly accountId: string

  /**
   * Their username
   */
  readonly username: string

  /**
   * Staff member who gave it, or null
   */
  readonly grantedBy: string | null

  /**
   * When they got it
   */
  readonly grantedAt: string

  /**
   * Staff note, or null
   */
  readonly note: string | null
}

/**
 * Shapes a badge for a response
 * @param badge the stored badge
 */
export const badgeView = (badge: Badge): BadgeView => ({
  id: badge.id,
  key: badge.key,
  name: badge.name,
  description: badge.description,
  icon: badge.icon ? `/badges/icons/${badge.icon}` : null,
  color: badge.color,
  position: badge.position,
  hidden: badge.hidden,
  createdAt: badge.createdAt.toISOString(),
  updatedAt: badge.updatedAt.toISOString(),
})

/**
 * Shapes a held badge for a profile
 * @param held badge and grant together
 */
export const heldView = (held: HeldBadge): HeldView => ({
  badge: badgeView(held.badge),
  grantedAt: held.grantedAt.toISOString(),
})

/**
 * Shapes a holder for staff
 * @param holding account and grant together
 */
export const holderView = (holding: BadgeHolding): HolderView => ({
  accountId: holding.id,
  username: holding.username,
  grantedBy: holding.grantedBy,
  grantedAt: holding.grantedAt.toISOString(),
  note: holding.note,
})
