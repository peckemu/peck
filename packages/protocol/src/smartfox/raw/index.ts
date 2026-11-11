import { type SmartFoxFormat } from '../packet/index.ts'

/**
 * A frame with a header no packet is registered for
 * @class
 */
export class RawPacket {
  /**
   * Command or action it came as
   */
  public readonly header: string

  /**
   * Room it came from
   */
  public readonly room: number

  /**
   * Which of SmartFox's formats it used
   */
  public readonly format: SmartFoxFormat

  /**
   * XT values after the room, empty for other formats
   */
  public readonly args: readonly string[]

  /**
   * @param header command or action
   * @param room room it came from
   * @param format which format it used
   * @param args XT values after the room
   */
  public constructor(
    header: string,
    room: number,
    format: SmartFoxFormat,
    args: readonly string[] = [],
  ) {
    this.header = header
    this.room = room
    this.format = format
    this.args = args
  }
}

/**
 * The Flash client asking for the socket policy
 * @class
 */
export class PolicyRequest {
  /**
   * What the client sends
   */
  public static readonly frame: string = '<policy-file-request/>'
}
