import { Post } from '../../../domain/entities/post';

/**
 * HTTP response body representing one post.
 */
export class GetPostResponse {
  /**
   * Stable post identifier.
   */
  id!: string;

  poster!: {
    id: string;
    name: string;
  };

  /**
   * Created post title.
   */
  title!: string;

  /**
   * Created post content.
   */
  content!: string;

  /**
   * Absolute backend redirect URL for the uploaded post image.
   */
  imageRedirectUrl!: string;

  /**
   * Topics associated with the created post.
   */
  topics!: string[];

  /**
   * Post creation timestamp serialized as an ISO string.
   */
  createdAt!: string;

  /**
   * Post last-updated timestamp serialized as an ISO string.
   */
  updatedAt!: string;

  /**
   * Builds the response DTO from one post entity.
   *
   * @param post Post entity.
   * @param apiBaseUrl Public API base URL.
   * @returns Response DTO ready for JSON serialization.
   */
  static fromPost(post: Post, apiBaseUrl: string): GetPostResponse {
    return {
      id: post.id,
      poster: post.poster,
      title: post.title,
      content: post.content,
      imageRedirectUrl: `${apiBaseUrl}${post.imagePath}`,
      topics: post.topics,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    };
  }
}
