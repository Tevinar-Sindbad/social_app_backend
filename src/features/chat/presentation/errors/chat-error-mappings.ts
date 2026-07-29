import { HttpStatus } from '@nestjs/common';
import { type ExpectedErrorMappingDefinition } from '../../../../app/presentation/filters/expected-error-mapping';
import { ChatMemberNotFoundError } from '../../application/errors/chat-member-not-found.error';
import { ChatNotFoundError } from '../../application/errors/chat-not-found.error';
import { InvalidChatCandidateCursorError } from '../../application/errors/invalid-chat-candidate-cursor.error';
import { InvalidChatListCursorError } from '../../application/errors/invalid-chat-list-cursor.error';
import { InvalidChatMessageCursorError } from '../../application/errors/invalid-chat-message-cursor.error';
import {
  InvalidChatMemberIdError,
  InvalidChatMembersError,
} from '../../domain/value-objects/chat-members';
import { InvalidChatMessageContentError } from '../../domain/value-objects/chat-message-content';

/**
 * Public HTTP error mappings owned by the chat feature.
 */
export const CHAT_ERROR_MAPPINGS: readonly ExpectedErrorMappingDefinition[] = [
  {
    errorType: InvalidChatMemberIdError,
    code: 'invalid_chat_member_id',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidChatMembersError,
    code: 'invalid_chat_members',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidChatMessageContentError,
    code: 'invalid_chat_message_content',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidChatCandidateCursorError,
    code: 'invalid_chat_candidate_cursor',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidChatListCursorError,
    code: 'invalid_chat_list_cursor',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidChatMessageCursorError,
    code: 'invalid_chat_message_cursor',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: ChatMemberNotFoundError,
    code: 'chat_member_not_found',
    httpStatus: HttpStatus.NOT_FOUND,
  },
  {
    errorType: ChatNotFoundError,
    code: 'chat_not_found',
    httpStatus: HttpStatus.NOT_FOUND,
  },
];
