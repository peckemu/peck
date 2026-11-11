import {
  currentTimestamp,
  Entity,
  Field,
  type filledKey,
  Id,
  type idKey,
  ManyToOne,
  sql,
} from 'uql-orm'

import { Account } from '../../accounts/account/index.ts'
import { Badge } from '../badge/index.ts'

/**
 * A badge an account holds
 * @class
 */
@Entity<BadgeGrant>({
  name: 'account_badges',
  checks: [
    {
      name: 'account_badges_note_check',
      where: (grant) => sql`char_length(${grant.note}) <= 280`,
    },
  ],
})
export class BadgeGrant {
  /**
   * Columns making up the key
   */
  declare public [idKey]?: 'accountId' | 'badgeId'

  /**
   * Columns Postgres fills in
   */
  declare public [filledKey]?: 'grantedAt'

  /**
   * Who holds it
   */
  @Id({ type: 'uuid', references: () => Account, onDelete: 'CASCADE' })
  public accountId!: string

  /**
   * Which badge
   */
  @Id({ type: 'uuid', references: () => Badge, onDelete: 'CASCADE' })
  public badgeId!: string

  /**
   * Staff member who gave it
   */
  @Field({ references: () => Account, nullable: true, onDelete: 'SET NULL' })
  public grantedBy?: string | null

  /**
   * When it was given
   */
  @Field({ type: Date, nullable: false, defaultValue: currentTimestamp })
  public grantedAt!: Date

  /**
   * Staff note, or null
   */
  @Field({ type: 'text', nullable: true })
  public note?: string | null

  /**
   * The badge itself
   */
  @ManyToOne({ entity: () => Badge, references: (grant) => grant.badgeId })
  public badge?: Badge

  /**
   * The account holding it
   */
  @ManyToOne({
    entity: () => Account,
    references: (grant) => grant.accountId,
  })
  public account?: Account
}
