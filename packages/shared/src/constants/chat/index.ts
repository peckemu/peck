/**
 * How a chat message was made
 */
export const ChatKind = {
  /**
   * Free chat
   */
  Free: 0,
  /**
   * A predefined phrase
   */
  SafeChat: 1,
  /**
   * An emote
   */
  Emote: 2,
  /**
   * An action
   */
  Action: 3,
  /**
   * An emote attached to the avatar
   */
  AttachmentEmote: 4,
  /**
   * A lasting emote
   */
  PermanentEmote: 5,
  /**
   * Riding a slide
   */
  Slide: 6,
  /**
   * A pet's action
   */
  PetAction: 7,
  /**
   * The avatar's blend colour
   */
  BlendColor: 8,
  /**
   * Safe chat account free chat
   */
  FreeSafeChat: 9,
  /**
   * The avatar's transparency
   */
  Alpha: 10,
  /**
   * Hosting a custom adventure
   */
  CustomAdventure: 11,
  /**
   * Hosting a player versus player game
   */
  CustomPvp: 12,
  /**
   * Away from the keyboard or back
   */
  Away: 40,
} as const

/**
 * One of the chat kind values
 */
export type ChatKind = (typeof ChatKind)[keyof typeof ChatKind]

/**
 * Every chat kind value
 */
const CHAT_KINDS: ReadonlySet<number> = new Set(Object.values(ChatKind))

/**
 * Checks for a chat kind
 * @param value The number to check
 * @returns Whether the number is a chat kind
 */
export const isChatKind = (value: number): value is ChatKind =>
  CHAT_KINDS.has(value)

/**
 * Away states the client shows on an avatar
 */
export const AwayState = {
  /**
   * Back at the keyboard
   */
  Back: 0,
  /**
   * Away from the keyboard
   */
  Away: 1,
  /**
   * Editing their avatar
   */
  Editing: 2,
} as const

/**
 * Highest away state the client sends
 */
const MOST_AWAY = 3

/**
 * Whether a number is an away state the client sends
 * @param value the state from the chat text
 */
export const isAwayState = (value: number): boolean =>
  Number.isInteger(value) && value >= AwayState.Back && value <= MOST_AWAY
