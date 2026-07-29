import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../../core/database/database.service';
import {
  type PostCreator,
  type CreatePostRecordParams,
} from '../../application/ports/post-creator.port';
import { PostRow, mapPostRowToRecord } from './post-row';
import { Post } from '../../domain/entities/post';

/**
 * Postgres-backed implementation of the post creator port.
 */
@Injectable()
export class PostgresPostCreator implements PostCreator {
  /**
   * Receives the shared database service used to insert post records.
   *
   * @param database Nest-injected Postgres access wrapper.
   */
  constructor(private readonly database: DatabaseService) {}

  /**
   * Persists a post row and maps poster foreign-key failures to a stable
   * application outcome.
   *
   * @param params Post data to persist.
   * @returns The outcome of the post creation attempt.
   */
  async create(params: CreatePostRecordParams): Promise<Post> {
    const rows = await this.database.sql<PostRow[]>`
    with inserted as (
      insert into posts (
        id,
        author_id,
        title,
        content,
        image_key,
        topics
      )
      values (
        ${params.id},
        ${params.posterId},
        ${params.title},
        ${params.content},
        ${params.imageKey},
        ${params.topics}
      )
      returning
        id,
        author_id,
        title,
        content,
        topics,
        created_at,
        updated_at
    )
    select
      i.id,
      i.author_id as "posterId",
      p.name as "posterName",
      i.title,
      i.content,
      i.topics,
      i.created_at as "createdAt",
      i.updated_at as "updatedAt"
    from inserted i
    join profiles p on p.user_id = i.author_id
  `;

    const row = rows[0];

    if (!row) {
      throw new Error('Post creation failed');
    }

    return mapPostRowToRecord(row);
  }
}
