import { inject, injectable } from '@needle-di/core'
import {
  AccountRepository,
  type Badge,
  type BadgeHolder,
  type BadgeHolding,
  type BadgeInput,
  BadgeRepository,
  type HeldBadge,
} from '@peck/database'
import { type Logger } from '@peck/logger'

import { ServiceError } from '../../../errors/index.ts'
import { MOST_BYTES, Pictures } from '../../masterpieces/images/index.ts'
import { BadgeIcons } from '../icons/index.ts'
import { LoggerToken } from '../../../tokens/index.ts'

/**
 * File endings by picture type
 */
const ENDINGS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
} as const

/**
 * An icon ready to stream
 */
export type IconFile = {
  /**
   * Bytes to stream
   */
  readonly file: Blob

  /**
   * Its content type
   */
  readonly type: string
}

/**
 * Looks after badges and who holds them
 * @class
 */
@injectable()
export class BadgeService {
  /**
   * Badges and grants
   */
  private readonly badges = inject<BadgeRepository>(BadgeRepository)

  /**
   * Account lookups
   */
  private readonly accounts = inject<AccountRepository>(AccountRepository)

  /**
   * Where icons are kept
   */
  private readonly icons = inject<BadgeIcons>(BadgeIcons)

  /**
   * Where problems get written
   */
  private readonly log = inject<Logger>(LoggerToken)

  /**
   * Lists badges in order
   * @param hidden whether hidden ones come too
   */
  public async list(hidden: boolean): Promise<Badge[]> {
    return this.badges.list(hidden)
  }

  /**
   * Makes a badge
   * @param actorId staff member
   * @param input the new badge
   */
  public async create(actorId: string, input: BadgeInput): Promise<Badge> {
    BadgeService.check(input)

    const badge = await this.badges.create(input, actorId)
    if (!badge) throw new ServiceError('Badge key is taken', 'CONFLICT')

    return badge
  }

  /**
   * Changes a badge
   * @param actorId staff member
   * @param id badge id
   * @param input what it becomes
   */
  public async update(
    actorId: string,
    id: string,
    input: BadgeInput,
  ): Promise<Badge> {
    const badge = await this.found(id)

    BadgeService.check(input)

    const saved = await this.badges.update(badge, input, actorId)
    if (!saved) throw new ServiceError('Badge key is taken', 'CONFLICT')

    return saved
  }

  /**
   * Deletes a badge and its icon
   * @param actorId staff member
   * @param id badge id
   */
  public async remove(actorId: string, id: string): Promise<void> {
    const badge = await this.found(id)

    await this.badges.remove(badge, actorId)

    if (badge.icon) await this.forget(badge.icon)
  }

  /**
   * Uploads or replaces a badge's icon
   * @param actorId staff member
   * @param id badge id
   * @param bytes the picture
   */
  public async setIcon(
    actorId: string,
    id: string,
    bytes: Uint8Array,
  ): Promise<Badge> {
    const badge = await this.found(id)

    if (bytes.length > MOST_BYTES) {
      throw new ServiceError('Icon is too large', 'INVALID')
    }

    const picture = Pictures.read(bytes)
    if (!picture) {
      throw new ServiceError('Icon must be a PNG or JPEG', 'INVALID')
    }

    if (!this.icons.ready) {
      throw new ServiceError('Icon storage is not set up', 'UNAVAILABLE')
    }

    const name = `${crypto.randomUUID()}.${ENDINGS[picture.type]}`
    await this.icons.put(name, bytes, picture.type)

    const saved = await this.badges.setIcon(badge, name, actorId)
    if (!saved) throw new ServiceError('Badge not found', 'NOT_FOUND')

    if (badge.icon) await this.forget(badge.icon)

    return saved
  }

  /**
   * Finds an icon in use, or null
   * @param name file name it is kept under
   */
  public async icon(name: string): Promise<IconFile | null> {
    const badge = await this.badges.byIcon(name)
    const file = badge ? this.icons.file(name) : null
    if (!file) return null

    return {
      file,
      type: name.endsWith(`.${ENDINGS['image/png']}`)
        ? 'image/png'
        : 'image/jpeg',
    }
  }

  /**
   * Gives a badge to an account
   * @param actorId staff member
   * @param id badge id
   * @param accountId who gets it
   * @param note staff note, or null
   */
  public async grant(
    actorId: string,
    id: string,
    accountId: string,
    note: string | null,
  ): Promise<void> {
    const badge = await this.found(id)
    const holder = await this.holder(accountId)

    const granted = await this.badges.grant(
      badge,
      holder,
      note === '' ? null : note,
      actorId,
    )
    if (!granted) {
      throw new ServiceError('Account already has this badge', 'CONFLICT')
    }
  }

  /**
   * Takes a badge from an account
   * @param actorId staff member
   * @param id badge id
   * @param accountId who loses it
   */
  public async revoke(
    actorId: string,
    id: string,
    accountId: string,
  ): Promise<void> {
    const badge = await this.found(id)
    const holder = await this.holder(accountId)

    const revoked = await this.badges.revoke(badge, holder, actorId)
    if (!revoked) {
      throw new ServiceError("Account doesn't have this badge", 'NOT_FOUND')
    }
  }

  /**
   * Lists everyone holding a badge
   * @param id badge id
   */
  public async holders(id: string): Promise<BadgeHolding[]> {
    const badge = await this.found(id)

    return this.badges.holders(badge.id)
  }

  /**
   * Lists an account's public badges
   * @param accountId the account
   */
  public async heldBy(accountId: string): Promise<HeldBadge[]> {
    const holder = await this.holder(accountId)

    return this.badges.heldBy(holder.id, false)
  }

  /**
   * Lists a username's public badges
   * @param username who to look up
   */
  public async heldByName(username: string): Promise<HeldBadge[]> {
    const account = await this.accounts.byLogin(username)
    if (!account) throw new ServiceError('Account not found', 'NOT_FOUND')

    return this.badges.heldBy(account.id, false)
  }

  /**
   * Finds a badge or refuses
   * @param id badge id
   */
  private async found(id: string): Promise<Badge> {
    const badge = await this.badges.byId(id)
    if (!badge) throw new ServiceError('Badge not found', 'NOT_FOUND')

    return badge
  }

  /**
   * Finds an account or refuses
   * @param accountId the account
   */
  private async holder(accountId: string): Promise<BadgeHolder> {
    const account = await this.accounts.byId(accountId)
    if (!account) throw new ServiceError('Account not found', 'NOT_FOUND')

    return { id: account.id, username: account.username }
  }

  /**
   * Deletes an old icon from the bucket
   * @param name file name it is kept under
   */
  private async forget(name: string): Promise<void> {
    await this.icons.remove(name).catch((error: unknown) => {
      this.log.warn({ err: error, name }, 'old badge icon not removed')
    })
  }

  /**
   * Refuses a badge that won't save
   * @param input badge being saved
   */
  private static check(input: BadgeInput): void {
    const refusal = BadgeRepository.refusal(input)
    if (refusal !== null) throw new ServiceError(refusal, 'INVALID')
  }
}
