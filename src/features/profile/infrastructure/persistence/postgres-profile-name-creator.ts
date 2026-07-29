import { Injectable } from '@nestjs/common';
import postgres from 'postgres';
import { DatabaseService } from '../../../../core/database/database.service';
import { ProfileAlreadyExistsError } from '../../application/errors/profile-already-exists.error';
import {
  type CreatedProfileName,
  type ProfileNameCreator,
} from '../../application/ports/profile-name-creator.port';

/**
 * Database row shape returned by the profile-name insert query.
 */
type CreatedProfileNameRow = CreatedProfileName;

/**
 * Stable PostgreSQL error code used for unique-constraint violations.
 */
const UNIQUE_VIOLATION_ERROR_CODE = '23505';

/**
 * Constraint name emitted when one app user already owns a profile row.
 */
const PROFILES_PRIMARY_KEY_CONSTRAINT_NAME = 'profiles_pkey';

/**
 * Postgres-backed implementation of the profile-name creation port.
 */
@Injectable()
export class PostgresProfileNameCreator implements ProfileNameCreator {
  /**
   * Receives the shared database service used to persist profile rows.
   *
   * @param database Nest-injected Postgres access wrapper.
   */
  constructor(private readonly database: DatabaseService) {}

  /**
   * Creates the first profile row for one app user.
   *
   * @param params App user id plus validated profile name.
   * @param params.userId App user id
   * @param params.name Validated profile name.
   *
   * @returns The created profile-name projection.
   * @throws {ProfileAlreadyExistsError} Thrown when the app user already has a
   * profile row.
   */
  async createName(params: {
    userId: string;
    name: string;
  }): Promise<CreatedProfileName> {
    try {
      const rows = await this.database.sql<CreatedProfileNameRow[]>`
        insert into profiles (
          user_id,
          name
        )
        values (
          ${params.userId},
          ${params.name}
        )
        returning
          user_id as "userId",
          name
      `;

      return rows[0]!;
    } catch (error) {
      if (isDuplicateProfileError(error)) {
        throw new ProfileAlreadyExistsError();
      }

      throw error;
    }
  }
}

/**
 * Returns whether one database error represents a duplicate profile row for
 * the same app user.
 *
 * @param error Unknown failure raised by Postgres.
 * @returns `true` when the profile primary key already exists.
 */
function isDuplicateProfileError(error: unknown): boolean {
  return (
    error instanceof postgres.PostgresError &&
    error.code === UNIQUE_VIOLATION_ERROR_CODE &&
    error.constraint_name === PROFILES_PRIMARY_KEY_CONSTRAINT_NAME
  );
}
