import { Chat } from '../../domain/entities/chat';

export const CHAT_BY_ID_READER = Symbol('CHAT_BY_ID_READER');

/**
 * Application port used to read one visible chat by its stable identifier.
 */
export interface ChatByIdReader {
  /**
   * Reads one existing chat by id when it is visible to the caller.
   *
   * @param params Caller identity and target chat id.
   * @returns Matching chat when one exists and is visible, otherwise null.
   */
  findVisibleById(params: {
    userId: string;
    chatId: string;
  }): Promise<Chat | null>;
}
