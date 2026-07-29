import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../../core/database/database.service';
import {
  PostImageRecord,
  type PostReader,
  type FindRecentPostSliceParams,
  type RecentPostsSlice,
} from '../../application/ports/post-reader.port';
import { PostRow, mapPostRowToRecord } from './post-row';
import { Post } from '../../domain/entities/post';
/**
 * Postgres-backed implementation of the post reader port.
 */
@Injectable()
export class PostgresPostReader implements PostReader {
  /**
   * Receives the shared database service used to query post rows.
   *
   * @param database Nest-injected Postgres access wrapper.
   */
  constructor(private readonly database: DatabaseService) {}

  /**
   * Reads one recent slice of posts ordered from most recent to least recent.
   *
   * @param params Cursor window requested by the caller.
   * @returns Current slice of posts.
   */
  async findRecentSlice(
    params: FindRecentPostSliceParams,
  ): Promise<RecentPostsSlice> {
    const rows = params.cursor
      ? await this.database.sql<PostRow[]>`
        select
          b.id,
          b.created_at as "createdAt",
          b.author_id as "posterId",
          p.name as "posterName",
          b.title,
          b.content,
          b.topics,
          b.updated_at as "updatedAt"
        from posts b
        join profiles p
          on p.user_id = b.author_id
        where (b.created_at, b.id) < (${params.cursor.createdAt}, ${params.cursor.id})
        order by b.created_at desc, b.id desc
        limit ${params.limit}
      `
      : await this.database.sql<PostRow[]>`
        select
          b.id,
          b.created_at as "createdAt",
          b.author_id as "posterId",
          p.name as "posterName",
          b.title,
          b.content,
          b.topics,
          b.updated_at as "updatedAt"
        from posts b
        join profiles p
          on p.user_id = b.author_id
        order by b.created_at desc, b.id desc
        limit ${params.limit}
      `;

    return {
      items: rows.map(mapPostRowToRecord),
    };
  }

  /**
   * Returns the image record associated with one post.
   *
   * @param postId Stable post identifier.
   * @returns Post image record when found, otherwise null.
   */
  async findImageByPostId(postId: string): Promise<PostImageRecord | null> {
    const rows = await this.database.sql<PostImageRow[]>`
    select
      id as "postId",
      image_key as "imageKey"
    from posts
    where id = ${postId}
    limit 1
  `;

    return rows[0] ?? null;
  }

  /**
   * Reads one post by its stable identifier.
   *
   * @param postId Stable post identifier.
   * @returns Post record when found, otherwise null.
   */
  async findById(postId: string): Promise<Post | null> {
    const rows = await this.database.sql<PostRow[]>`
    select
      b.id,
      b.author_id as "posterId",
      p.name as "posterName",
      b.title,
      b.content,
      b.topics,
      b.created_at as "createdAt",
      b.updated_at as "updatedAt"
    from posts b
    join profiles p on p.user_id = b.author_id
    where b.id = ${postId}
    limit 1`;
    const row = rows[0];

    if (!row) {
      return null;
    }

    return mapPostRowToRecord(row);
  }
}

type PostImageRow = {
  postId: string;
  imageKey: string;
};
