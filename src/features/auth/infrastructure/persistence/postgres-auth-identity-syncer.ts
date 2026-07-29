import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import postgres from 'postgres';
import { DatabaseService } from '../../../../core/database/database.service';
import { AuthIdentityEmailConflictError } from '../../application/errors/auth-identity-email-conflict.error';
import {
  type AuthIdentitySyncer,
  type SyncedAuthIdentityUser,
} from '../../application/ports/identity/auth-identity-syncer.port';

type LinkedUserRow = {
  userId: string;
  email: string;
};

const UNIQUE_VIOLATION_ERROR_CODE = '23505';
const USERS_EMAIL_UNIQUE_CONSTRAINT_NAME = 'users_email_key';
const AUTH_IDENTITIES_PRIMARY_KEY_CONSTRAINT_NAME = 'auth_identities_pkey';

/**
 * Postgres-backed implementation of the Supabase-identity synchronizer port.
 */
@Injectable()
export class PostgresAuthIdentitySyncer implements AuthIdentitySyncer {
  /**
   * Receives the shared database service used to link app users and Supabase
   * identities.
   *
   * @param database Nest-injected Postgres access wrapper.
   */
  constructor(private readonly database: DatabaseService) {}

  /**
   * Creates or links one Supabase identity inside one transaction.
   *
   * @param params Supabase identity payload.
   * @param params.subject Stable Supabase subject identifier.
   * @param params.email Trusted email address from the verified Supabase identity.
   * @returns The app user that owns the synchronized identity.
   */
  async sync(params: {
    subject: string;
    email: string;
  }): Promise<SyncedAuthIdentityUser> {
    return this.database.sql.begin(async (sql) => {
      const linkedRows = await sql<LinkedUserRow[]>`
        select
          u.id as "userId",
          u.email
        from auth_identities ai
        inner join users u
          on u.id = ai.user_id
        where ai.subject = ${params.subject}
        limit 1
      `;

      const linkedUser = linkedRows[0];
      if (linkedUser) {
        try {
          await sql`
            update users
            set
              email = ${params.email}
            where id = ${linkedUser.userId}
          `;
        } catch (error) {
          if (isUsersEmailConflict(error)) {
            throw new AuthIdentityEmailConflictError();
          }

          throw error;
        }

        await sql`
          update auth_identities
          set last_authenticated_at = now()
          where subject = ${params.subject}
        `;

        return {
          ...linkedUser,
          email: params.email,
        };
      }

      const provisionalUserId = randomUUID();

      try {
        await sql`
          insert into users (
            id,
            email
          )
          values (
            ${provisionalUserId},
            ${params.email}
          )
        `;
      } catch (error) {
        if (isUsersEmailConflict(error)) {
          throw new AuthIdentityEmailConflictError();
        }

        throw error;
      }

      try {
        await sql`
          insert into auth_identities (
            subject,
            user_id
          )
          values (
            ${params.subject},
            ${provisionalUserId}
          )
        `;
      } catch (error) {
        if (!isAuthIdentityConflict(error)) {
          throw error;
        }

        // Race-condition path: another concurrent request linked the same
        // Supabase subject after our initial read but before this insert.
        // Drop the provisional app user created by this request, then reread
        // and return the already-linked app user.
        await sql`
          delete from users
          where id = ${provisionalUserId}
        `;

        const concurrentLinkedRows = await sql<LinkedUserRow[]>`
          select
            u.id as "userId",
            u.email
          from auth_identities ai
          inner join users u
            on u.id = ai.user_id
          where ai.subject = ${params.subject}
          limit 1
        `;

        const concurrentLinkedUser = concurrentLinkedRows[0];
        if (concurrentLinkedUser) {
          return concurrentLinkedUser;
        }

        throw error;
      }

      return {
        userId: provisionalUserId,
        email: params.email,
      };
    });
  }
}

/**
 * Returns whether one database error represents a conflicting app user email.
 *
 * @param error Unknown failure raised by Postgres.
 * @returns `true` when the error comes from the `users.email` unique constraint.
 */
function isUsersEmailConflict(error: unknown): boolean {
  return (
    error instanceof postgres.PostgresError &&
    error.code === UNIQUE_VIOLATION_ERROR_CODE &&
    error.constraint_name === USERS_EMAIL_UNIQUE_CONSTRAINT_NAME
  );
}

/**
 * Returns whether one database error represents a concurrent identity insert
 * for the same Supabase subject.
 *
 * @param error Unknown failure raised by Postgres.
 * @returns `true` when the auth-identity primary key already exists.
 */
function isAuthIdentityConflict(error: unknown): boolean {
  return (
    error instanceof postgres.PostgresError &&
    error.code === UNIQUE_VIOLATION_ERROR_CODE &&
    error.constraint_name === AUTH_IDENTITIES_PRIMARY_KEY_CONSTRAINT_NAME
  );
}
