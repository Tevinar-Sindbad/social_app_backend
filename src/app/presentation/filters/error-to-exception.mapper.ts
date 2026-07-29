import { HttpStatus, Injectable } from '@nestjs/common';
import { AUTH_ERROR_MAPPINGS } from '../../../features/auth/presentation/errors/auth-error-mappings';
import { POST_ERROR_MAPPINGS } from '../../../features/post/presentation/errors/post-error-mappings';
import { CHAT_ERROR_MAPPINGS } from '../../../features/chat/presentation/errors/chat-error-mappings';
import { PROFILE_ERROR_MAPPINGS } from '../../../features/profile/presentation/errors/profile-error-mappings';

const EXPECTED_ERROR_MAPPINGS = [
  ...AUTH_ERROR_MAPPINGS,
  ...POST_ERROR_MAPPINGS,
  ...CHAT_ERROR_MAPPINGS,
  ...PROFILE_ERROR_MAPPINGS,
] as const;

/**
 * Error metadata shared by transport-specific exception filters.
 */
export type MappedException = {
  code: string;
  httpStatus: HttpStatus;
  message: string;
  isExpected: boolean;
};

/**
 * Fallback public error contract used when no expected mapping matches.
 */
const UNEXPECTED_EXCEPTION: MappedException = {
  code: 'internal_server_error',
  httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
  message: 'Internal server error',
  isExpected: false,
};

/**
 * Maps thrown errors to a transport-neutral public error description.
 */
@Injectable()
export class ErrorToExceptionMapper {
  /**
   * Converts an unknown thrown value into the public error contract used by
   * transport-specific exception filters.
   *
   * @param error Error thrown from the request pipeline.
   * @returns Public error metadata for the active transport filter.
   */
  mapError(error: unknown): MappedException {
    if (!(error instanceof Error)) {
      return UNEXPECTED_EXCEPTION;
    }

    const mapping = EXPECTED_ERROR_MAPPINGS.find(
      (candidate) => error instanceof candidate.errorType,
    );

    if (!mapping) {
      return UNEXPECTED_EXCEPTION;
    }

    return {
      code: mapping.code,
      httpStatus: mapping.httpStatus,
      message: error.message,
      isExpected: true,
    };
  }
}
