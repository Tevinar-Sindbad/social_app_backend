import { HttpStatus } from '@nestjs/common';
import { type ExpectedErrorMappingDefinition } from '../../../../app/presentation/filters/expected-error-mapping';
import { PostNotFoundError } from '../../application/errors/post-not-found';
import { InvalidPostCursorError } from '../../application/pagination/post.cursor';
import { InvalidPostContentError } from '../../domain/value-objects/post-content';
import { InvalidPostImageError } from '../../domain/value-objects/post-image';
import { InvalidPostTitleError } from '../../domain/value-objects/post-title';
import { InvalidPostTopicError } from '../../domain/value-objects/post-topic';

/**
 * Public HTTP error mappings owned by the post feature.
 */
export const POST_ERROR_MAPPINGS: readonly ExpectedErrorMappingDefinition[] = [
  {
    errorType: InvalidPostCursorError,
    code: 'invalid_post_cursor',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidPostTitleError,
    code: 'invalid_post_title',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidPostContentError,
    code: 'invalid_post_content',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidPostImageError,
    code: 'invalid_post_image',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: InvalidPostTopicError,
    code: 'invalid_post_topic',
    httpStatus: HttpStatus.BAD_REQUEST,
  },
  {
    errorType: PostNotFoundError,
    code: 'post_not_found',
    httpStatus: HttpStatus.NOT_FOUND,
  },
];
