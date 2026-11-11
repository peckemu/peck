import { defineBuilderMigration } from 'uql-orm/migrate'

/**
 * Audited actions from before
 */
const ACTIONS = [
  'role.created',
  'role.updated',
  'role.deleted',
  'member.role_changed',
  'override.granted',
  'override.revoked',
  'override.removed',
  'server.drained',
  'server.reopened',
  'masterpiece.approved',
  'masterpiece.rejected',
  'player.banned',
  'player.muted',
  'player.kicked',
  'player.invisible',
  'sanction.lifted',
  'report.resolved',
  'server.broadcast',
  'party.ended',
  'jamagram.redacted',
]

/**
 * What staff do with badges
 */
const BADGE_ACTIONS = [
  'badge.created',
  'badge.updated',
  'badge.deleted',
  'badge.granted',
  'badge.revoked',
]

/**
 * Audit targets from before
 */
const TARGETS = ['account', 'role', 'server', 'masterpiece', 'player', 'report']

/**
 * Quotes values for a check
 * @param values what goes in the list
 */
const list = (values: readonly string[]): string =>
  values.map((value) => `'${value}'`).join(', ')

/**
 * Lets the audit log record badge changes
 */
export default defineBuilderMigration({
  /**
   * Applies the migration
   * @param schema the schema builder
   */
  async up(schema) {
    await schema.raw(`
      ALTER TABLE "audit_log" DROP CONSTRAINT "_uql_audit_log__action_e37d7d";
      ALTER TABLE "audit_log" DROP CONSTRAINT "_uql_audit_log__target_kind_56515e";
      ALTER TABLE "audit_log" ADD CONSTRAINT "_uql_audit_log__action_9219f3"
        CHECK ("action" IN (${list([...ACTIONS, ...BADGE_ACTIONS])}));
      ALTER TABLE "audit_log" ADD CONSTRAINT "_uql_audit_log__target_kind_51d6c7"
        CHECK ("target_kind" IN (${list([...TARGETS, 'badge'])}));
    `)
  },

  /**
   * Reverts the migration
   * @param schema the schema builder
   */
  async down(schema) {
    await schema.raw(`
      DELETE FROM "audit_log"
        WHERE "action" IN (${list(BADGE_ACTIONS)}) OR "target_kind" = 'badge';
      ALTER TABLE "audit_log" DROP CONSTRAINT "_uql_audit_log__action_9219f3";
      ALTER TABLE "audit_log" DROP CONSTRAINT "_uql_audit_log__target_kind_51d6c7";
      ALTER TABLE "audit_log" ADD CONSTRAINT "_uql_audit_log__action_e37d7d"
        CHECK ("action" IN (${list(ACTIONS)}));
      ALTER TABLE "audit_log" ADD CONSTRAINT "_uql_audit_log__target_kind_56515e"
        CHECK ("target_kind" IN (${list(TARGETS)}));
    `)
  },
})
