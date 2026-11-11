import { z } from 'zod'

/**
 * A badge being saved
 */
export const badgeSchema = z.object({
  key: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(40),
  description: z.string().max(280).default(''),
  color: z.string().length(7),
  position: z.number().int().min(0).max(1_000_000).default(0),
  hidden: z.boolean().default(false),
})

/**
 * A badge id in the path
 */
export const badgeIdSchema = z.object({
  id: z.uuid(),
})

/**
 * An account id in the path
 */
export const accountIdSchema = z.object({
  id: z.uuid(),
})

/**
 * A username in the path
 */
export const usernameSchema = z.object({
  username: z
    .string()
    .min(1)
    .max(20)
    .refine((username) => !username.includes('@'), 'Username is not valid'),
})

/**
 * A badge and holder in the path
 */
export const holderPathSchema = z.object({
  id: z.uuid(),
  accountId: z.uuid(),
})

/**
 * A badge going to an account
 */
export const grantSchema = z.object({
  accountId: z.uuid(),
  note: z.string().trim().max(280).nullable().default(null),
})

/**
 * An uploaded icon
 */
export const iconSchema = z.object({
  icon: z.instanceof(File, { message: 'Icon is missing' }),
})

/**
 * An icon's file name in the path
 */
export const iconNameSchema = z.object({
  name: z.string().min(1).max(64),
})
