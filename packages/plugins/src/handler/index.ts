/**
 * A class whose methods handle packets with Netify's on decorator
 */
export type HandlerClass = (abstract new (...args: never[]) => object) & {
  /**
   * Takes over Peck's own handler for the same packets
   */
  readonly replaces?: boolean
}
