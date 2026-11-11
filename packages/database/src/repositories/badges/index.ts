import { Badge } from '../../entities/badges/badge/index.ts'
import { BadgeGrant } from '../../entities/badges/grant/index.ts'
import { type Database } from '../../pool/index.ts'
import { writeAudit } from '../audit/index.ts'

/**
 * Characters a badge key may use
 */
const KEY = 'abcdefghijklmnopqrstuvwxyz0123456789-'

/**
 * Characters after the hash in a colour
 */
const HEX = '0123456789abcdef'

/**
 * A badge being saved
 */
export type BadgeInput = {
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
}

/**
 * Someone a badge goes to
 */
export type BadgeHolder = {
  /**
   * Their account id
   */
  readonly id: string

  /**
   * Their username
   */
  readonly username: string
}

/**
 * A badge an account holds
 */
export type HeldBadge = {
  /**
   * The badge itself
   */
  readonly badge: Badge

  /**
   * Staff member who gave it, or null
   */
  readonly grantedBy: string | null

  /**
   * When it was given
   */
  readonly grantedAt: Date

  /**
   * Staff note, or null
   */
  readonly note: string | null
}

/**
 * An account holding a badge
 */
export type BadgeHolding = BadgeHolder & {
  /**
   * Staff member who gave it, or null
   */
  readonly grantedBy: string | null

  /**
   * When it was given
   */
  readonly grantedAt: Date

  /**
   * Staff note, or null
   */
  readonly note: string | null
}

/**
 * Keeps badges and who holds them
 * @class
 */
export class BadgeRepository {
  /**
   * Where badges live
   */
  private readonly database: Database

  /**
   * @param database connection the queries run on
   */
  public constructor(database: Database) {
    this.database = database
  }

  /**
   * Why a badge won't do, or null
   * @param input badge being saved
   */
  public static refusal(input: BadgeInput): string | null {
    if (input.key.length > 40 || !BadgeRepository.made(input.key, KEY)) {
      return 'Key must be lowercase letters, numbers and hyphens'
    }

    const name = input.name.trim()
    if (name.length === 0) return 'Name is missing'
    if (name.length > 40) return 'Name is too long'
    if (input.description.length > 280) return 'Description is too long'

    const hex = input.color.slice(1).toLowerCase()
    const color =
      input.color.startsWith('#') &&
      hex.length === 6 &&
      BadgeRepository.made(hex, HEX)
    if (!color) return 'Colour is not a hex code'

    return Number.isSafeInteger(input.position) && input.position >= 0
      ? null
      : 'Position is not a whole number'
  }

  /**
   * Lists badges in order
   * @param hidden whether hidden ones come too
   */
  public async list(hidden: boolean): Promise<Badge[]> {
    return this.database.findMany(Badge, {
      $where: hidden ? {} : { hidden: false },
      $sort: { position: 'asc', name: 'asc' },
    })
  }

  /**
   * Finds a badge by id
   * @param id badge id
   */
  public async byId(id: string): Promise<Badge | null> {
    return (await this.database.findOneById(Badge, id)) ?? null
  }

  /**
   * Finds a badge by its slug
   * @param key lowercase slug
   */
  public async byKey(key: string): Promise<Badge | null> {
    return (await this.database.findOne(Badge, { $where: { key } })) ?? null
  }

  /**
   * Finds the badge using an icon
   * @param icon bucket key of the picture
   */
  public async byIcon(icon: string): Promise<Badge | null> {
    return (await this.database.findOne(Badge, { $where: { icon } })) ?? null
  }

  /**
   * Makes a badge, or null if the key is taken
   * @param input the new badge
   * @param actorId staff member, or null from the console
   */
  public async create(
    input: BadgeInput,
    actorId: string | null,
  ): Promise<Badge | null> {
    const id = crypto.randomUUID()

    const made = await this.database.transaction(async (querier) => {
      if (await querier.exists(Badge, { $where: { key: input.key } })) {
        return false
      }

      await querier.insertOne(Badge, { id, ...input, createdBy: actorId })

      await writeAudit(querier, {
        actorId,
        action: 'badge.created',
        targetKind: 'badge',
        targetId: id,
        targetName: input.key,
        detail: { ...input },
      })

      return true
    })

    return made ? this.byId(id) : null
  }

  /**
   * Changes a badge, or null if the key is taken
   * @param badge what it was
   * @param input what it becomes
   * @param actorId staff member, or null from the console
   */
  public async update(
    badge: Badge,
    input: BadgeInput,
    actorId: string | null,
  ): Promise<Badge | null> {
    const saved = await this.database.transaction(async (querier) => {
      const clash = await querier.findOne(Badge, {
        $where: { key: input.key },
      })
      if (clash && clash.id !== badge.id) return false

      await querier.updateOneById(Badge, badge.id, input)

      await writeAudit(querier, {
        actorId,
        action: 'badge.updated',
        targetKind: 'badge',
        targetId: badge.id,
        targetName: input.key,
        detail: { ...input },
      })

      return true
    })

    return saved ? this.byId(badge.id) : null
  }

  /**
   * Swaps a badge's picture
   * @param badge the badge
   * @param icon bucket key of the new picture, or null
   * @param actorId staff member, or null from the console
   */
  public async setIcon(
    badge: Badge,
    icon: string | null,
    actorId: string | null,
  ): Promise<Badge | null> {
    await this.database.transaction(async (querier) => {
      await querier.updateOneById(Badge, badge.id, { icon })

      await writeAudit(querier, {
        actorId,
        action: 'badge.updated',
        targetKind: 'badge',
        targetId: badge.id,
        targetName: badge.key,
        detail: { icon },
      })
    })

    return this.byId(badge.id)
  }

  /**
   * Deletes a badge along with its grants
   * @param badge the badge
   * @param actorId staff member, or null from the console
   */
  public async remove(badge: Badge, actorId: string | null): Promise<void> {
    await this.database.transaction(async (querier) => {
      await querier.deleteOneById(Badge, badge.id)

      await writeAudit(querier, {
        actorId,
        action: 'badge.deleted',
        targetKind: 'badge',
        targetId: badge.id,
        targetName: badge.key,
      })
    })
  }

  /**
   * Gives a badge, or false if it is already held
   * @param badge the badge
   * @param holder who gets it
   * @param note staff note, or null
   * @param actorId staff member, or null from the console
   */
  public async grant(
    badge: Badge,
    holder: BadgeHolder,
    note: string | null,
    actorId: string | null,
  ): Promise<boolean> {
    return this.database.transaction(async (querier) => {
      const where = { accountId: holder.id, badgeId: badge.id }
      if (await querier.exists(BadgeGrant, { $where: where })) return false

      await querier.insertOne(BadgeGrant, {
        ...where,
        note,
        grantedBy: actorId,
      })

      await writeAudit(querier, {
        actorId,
        action: 'badge.granted',
        targetKind: 'account',
        targetId: holder.id,
        targetName: holder.username,
        detail: { badgeId: badge.id, badge: badge.key, note },
      })

      return true
    })
  }

  /**
   * Takes a badge away, or false if it wasn't held
   * @param badge the badge
   * @param holder who loses it
   * @param actorId staff member, or null from the console
   */
  public async revoke(
    badge: Badge,
    holder: BadgeHolder,
    actorId: string | null,
  ): Promise<boolean> {
    return this.database.transaction(async (querier) => {
      const removed = await querier.deleteMany(BadgeGrant, {
        $where: { accountId: holder.id, badgeId: badge.id },
      })
      if (removed === 0) return false

      await writeAudit(querier, {
        actorId,
        action: 'badge.revoked',
        targetKind: 'account',
        targetId: holder.id,
        targetName: holder.username,
        detail: { badgeId: badge.id, badge: badge.key },
      })

      return true
    })
  }

  /**
   * Lists the badges an account holds
   * @param accountId the account
   * @param hidden whether hidden ones come too
   */
  public async heldBy(
    accountId: string,
    hidden: boolean,
  ): Promise<HeldBadge[]> {
    const grants = await this.database.findMany(BadgeGrant, {
      $where: { accountId },
      $populate: { badge: true },
    })

    return grants
      .flatMap((grant): HeldBadge[] =>
        grant.badge && (hidden || !grant.badge.hidden)
          ? [
              {
                badge: grant.badge,
                grantedBy: grant.grantedBy ?? null,
                grantedAt: grant.grantedAt,
                note: grant.note ?? null,
              },
            ]
          : [],
      )
      .sort(
        (left, right) =>
          left.badge.position - right.badge.position ||
          left.badge.name.localeCompare(right.badge.name),
      )
  }

  /**
   * Lists everyone holding a badge
   * @param badgeId the badge
   */
  public async holders(badgeId: string): Promise<BadgeHolding[]> {
    const grants = await this.database.findMany(BadgeGrant, {
      $where: { badgeId },
      $populate: { account: true },
      $sort: { grantedAt: 'desc' },
    })

    return grants.flatMap((grant): BadgeHolding[] =>
      grant.account
        ? [
            {
              id: grant.accountId,
              username: grant.account.username,
              grantedBy: grant.grantedBy ?? null,
              grantedAt: grant.grantedAt,
              note: grant.note ?? null,
            },
          ]
        : [],
    )
  }

  /**
   * Checks text only uses some characters
   * @param text what to check
   * @param allowed characters it may use
   */
  private static made(text: string, allowed: string): boolean {
    if (text.length === 0) return false

    for (const char of text) {
      if (!allowed.includes(char)) return false
    }

    return true
  }
}
