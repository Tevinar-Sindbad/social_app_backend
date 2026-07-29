import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../../core/database/database.service';
import { type ChatByIdReader } from '../../application/ports/chat-by-id-reader.port';
import { Chat } from '../../domain/entities/chat';
import { ChatRow, mapPersistedChatRowToEntity } from './chat-row';

/**
 * Postgres-backed implementation of the id-based visible-chat lookup port.
 */
@Injectable()
export class PostgresChatByIdReader implements ChatByIdReader {
  /**
   * Receives the shared database service used to query chats by id.
   *
   * @param database Nest-injected Postgres access wrapper.
   */
  constructor(private readonly database: DatabaseService) {}

  /**
   * Reads one existing chat by id when it is visible to the caller.
   *
   * @param params Caller identity and target chat id.
   * @param params.userId Stable identifier of the authenticated caller.
   * @param params.chatId Stable identifier of the target chat.
   * @returns Matching chat when one exists and is visible, otherwise null.
   */
  async findVisibleById(params: {
    userId: string;
    chatId: string;
  }): Promise<Chat | null> {
    const rows = await this.database.sql<ChatRow[]>`
      select
        c.id as id,
        array_agg(cm.member_id order by lower(p.name), cm.member_id) as "memberIds",
        array_agg(p.name order by lower(p.name), cm.member_id) as "memberNames",
        lm.id as "lastMessageId",
        lm.author_id as "lastMessageAuthorId",
        ap.name as "lastMessageAuthorName",
        lm.content as "lastMessageContent",
        lm.created_at as "lastMessageCreatedAt"
      from chats c
      join chat_members self_membership
        on self_membership.chat_id = c.id
       and self_membership.member_id = ${params.userId}
      join chat_members cm
        on cm.chat_id = c.id
      join profiles p
        on p.user_id = cm.member_id
      left join chat_messages lm
        on lm.id = c.last_message_id
       and lm.chat_id = c.id
      left join profiles ap
        on ap.user_id = lm.author_id
      where c.id = ${params.chatId}
      group by
        c.id,
        lm.id,
        lm.author_id,
        ap.name,
        lm.content,
        lm.created_at
    `;

    const row = rows[0];

    if (!row) {
      return null;
    }

    return mapPersistedChatRowToEntity(row, 'Chat row');
  }
}
