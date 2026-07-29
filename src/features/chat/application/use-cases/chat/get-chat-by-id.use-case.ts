import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from '../../../../../core/contracts/use-case';
import { Chat } from '../../../domain/entities/chat';
import { ChatNotFoundError } from '../../errors/chat-not-found.error';
import {
  CHAT_BY_ID_READER,
  type ChatByIdReader,
} from '../../ports/chat-by-id-reader.port';

/**
 * Application use case responsible for finding one existing chat by id.
 *
 * Responsibilities:
 * - load the target chat by its stable identifier
 * - enforce caller visibility at the read boundary
 * - expose a stable not-found outcome when the chat is missing or hidden
 */
@Injectable()
export class GetChatByIdUseCase implements UseCase<GetChatByIdParams, Chat> {
  /**
   * Receives the capability required to read one visible chat by id.
   *
   * @param chatByIdReader Reads one visible chat by its identifier.
   */
  constructor(
    @Inject(CHAT_BY_ID_READER)
    private readonly chatByIdReader: ChatByIdReader,
  ) {}

  /**
   * Returns one existing chat visible to the authenticated caller.
   *
   * @param params Caller identity and target chat id.
   * @returns Matching chat payload ready for presentation.
   * @throws {ChatNotFoundError} Thrown when the chat is missing or not visible
   * to the caller.
   */
  async execute(params: GetChatByIdParams): Promise<Chat> {
    const chat = await this.chatByIdReader.findVisibleById({
      userId: params.userId,
      chatId: params.chatId,
    });

    if (!chat) {
      throw new ChatNotFoundError();
    }

    return chat;
  }
}

/**
 * Input required to read one existing chat by id.
 */
export type GetChatByIdParams = {
  userId: string;
  chatId: string;
};
