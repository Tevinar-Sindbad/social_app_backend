import { HttpStatus } from '@nestjs/common';
import { type ExpectedErrorMappingDefinition } from '../../../../app/presentation/filters/expected-error-mapping';
import { ProfileAlreadyExistsError } from '../../application/errors/profile-already-exists.error';
import { ProfileNotFoundError } from '../../application/errors/profile-not-found.error';
import { InvalidNameError } from '../../domain/value-objects/name';

/**
 * Public HTTP error mappings owned by the profile feature.
 */
export const PROFILE_ERROR_MAPPINGS: readonly ExpectedErrorMappingDefinition[] =
  [
    {
      errorType: InvalidNameError,
      code: 'invalid_name',
      httpStatus: HttpStatus.BAD_REQUEST,
    },
    {
      errorType: ProfileAlreadyExistsError,
      code: 'profile_already_exists',
      httpStatus: HttpStatus.CONFLICT,
    },
    {
      errorType: ProfileNotFoundError,
      code: 'profile_not_found',
      httpStatus: HttpStatus.NOT_FOUND,
    },
  ];
