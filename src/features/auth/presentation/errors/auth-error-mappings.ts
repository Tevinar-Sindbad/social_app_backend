import { HttpStatus } from '@nestjs/common';
import { type ExpectedErrorMappingDefinition } from '../../../../app/presentation/filters/expected-error-mapping';
import { AuthIdentityEmailConflictError } from '../../application/errors/auth-identity-email-conflict.error';
import { InvalidAccessTokenError } from '../../application/errors/invalid-access-token.error';

/**
 * Public HTTP error mappings owned by the auth feature.
 */
export const AUTH_ERROR_MAPPINGS: readonly ExpectedErrorMappingDefinition[] = [
  {
    errorType: InvalidAccessTokenError,
    code: 'invalid_access_token',
    httpStatus: HttpStatus.UNAUTHORIZED,
  },
  {
    errorType: AuthIdentityEmailConflictError,
    code: 'auth_identity_email_conflict',
    httpStatus: HttpStatus.CONFLICT,
  },
];
