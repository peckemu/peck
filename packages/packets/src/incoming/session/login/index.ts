import { Field, type TransformField } from '@netifyjs/protocol'
import { createHmac, timingSafeEqual } from 'node:crypto'

import { SmartFox } from '@peck/protocol'

import { Incoming } from '../../headers/index.ts'

/**
 * One of the values the client packs into the nick
 * @param index where it sits in the nick
 */
const nick = (index: number): TransformField<string, string> =>
  Field.transform<string, string>(Field.string(), {
    /**
     * The value at that spot
     * @param text the whole nick
     */
    decode: (text: string): string => text.split('%')[index] ?? '',
    /**
     * Never written back
     * @param value the value
     */
    encode: (value: string): string => value,
  })

/**
 * Logs in to a zone
 * @class
 */
export class LoginIncoming extends SmartFox.sys(
  Incoming.Login,
  {
    /**
     * The zone being logged in to
     */
    zone: Field.string(),
    /**
     * The web login token
     */
    token: Field.string(),
    /**
     * The login's signature, or null
     */
    signature: Field.optional(Field.string()),
    /**
     * The signed body
     */
    signedBody: Field.string(),
    /**
     * The username
     */
    username: nick(0),
    /**
     * The web session id
     */
    sessionId: nick(1),
    /**
     * The account language
     */
    language: nick(2),
    /**
     * The client build
     */
    deployVersion: nick(3),
    /**
     * The platform the client runs on
     */
    platform: nick(4),
    /**
     * The platform version
     */
    platformVersion: nick(5),
    /**
     * The operating system
     */
    os: nick(6),
    /**
     * The device fingerprint
     */
    fingerprint: nick(7),
  },
  {
    paths: {
      zone: 'login/@z',
      token: 'login/pword',
      username: 'login/nick',
      sessionId: 'login/nick',
      language: 'login/nick',
      deployVersion: 'login/nick',
      platform: 'login/nick',
      platformVersion: 'login/nick',
      os: 'login/nick',
      fingerprint: 'login/nick',
    },
    signature: 'signature',
    signedBody: 'signedBody',
  },
) {
  /**
   * Checks the login signature
   * @param key The connection's key
   * @returns Whether the signature is valid
   */
  public signedWith(key: string | null): boolean {
    if (key === null || this.signature === null || this.signature === '') {
      return false
    }
    const digest = createHmac('sha256', key).update(this.signedBody).digest()
    return [
      Buffer.from(this.signature, 'base64'),
      Buffer.from(this.signature, 'hex'),
    ].some(
      (given) =>
        given.length === digest.length && timingSafeEqual(given, digest),
    )
  }
}
