import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../../core/database/database.service';
import {
  type ProfileReader,
  type ProfileRecord,
} from '../../application/ports/profile-reader.port';

/**
 * Postgres-backed implementation of the profile reader port.
 */
@Injectable()
export class PostgresProfileReader implements ProfileReader {
  /**
   * Receives the shared database service used to query profile rows.
   *
   * @param database Nest-injected Postgres access wrapper.
   */
  constructor(private readonly database: DatabaseService) {}

  /**
   * Returns the app-owned profile for one user when it exists.
   *
   * @param userId Stable app user identifier.
   * @returns Profile projection when found, otherwise null.
   */
  async findByUserId(userId: string): Promise<ProfileRecord | null> {
    const rows = await this.database.sql<ProfileRecord[]>`
      select
        p.user_id as "userId",
        p.name
      from profiles p
      where p.user_id = ${userId}
      limit 1
    `;

    return rows[0] ?? null;
  }
}
