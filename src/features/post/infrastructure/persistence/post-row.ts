import { PostPoster } from '../../domain/entities/post-poster';
import { Post } from '../../domain/entities/post';

/**
 * Row shape returned by the post reader's SQL queries.
 *
 * This type is internal to the persistence layer and should not be used outside
 * of it. It may contain fields that are not present in the domain model, such as
 * database-specific metadata or denormalized data for query efficiency.
 */
export type PostRow = {
  id: string;
  posterId: string;
  posterName: string;
  title: string;
  content: string;
  imageKey: string;
  topics: string[];
  createdAt: Date;
  updatedAt: Date;
};

/**
 * Maps one raw SQL post row into the post entity.
 *
 * @param row Raw SQL row returned by the persistence layer.
 * @returns Post entity ready for application use.
 */
export function mapPostRowToRecord(row: PostRow): Post {
  return Post.create({
    id: row.id,
    poster: PostPoster.create({
      id: row.posterId,
      name: row.posterName,
    }),
    title: row.title,
    content: row.content,
    imagePath: `/posts/${row.id}/image`,
    topics: row.topics,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}
