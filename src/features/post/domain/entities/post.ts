import { PostPoster } from './post-poster';

/**
 * Domain entity representing one post returned by post application reads.
 */
export class Post {
  /**
   * Creates one immutable post entity.
   *
   * @param params Post data.
   * @param params.id Stable post identifier.
   * @param params.poster Public poster summary.
   * @param params.title Post title.
   * @param params.content Post content.
   * @param params.imagePath Internal image path.
   * @param params.topics Associated topic labels.
   * @param params.createdAt Creation timestamp.
   * @param params.updatedAt Last-update timestamp.
   * @returns A post domain entity.
   */
  static create(params: {
    id: string;
    poster: PostPoster;
    title: string;
    content: string;
    imagePath: string;
    topics: string[];
    createdAt: Date;
    updatedAt: Date;
  }): Post {
    return new Post(
      params.id,
      params.poster,
      params.title,
      params.content,
      params.imagePath,
      params.topics,
      params.createdAt,
      params.updatedAt,
    );
  }

  /**
   * Stores immutable post state.
   *
   * @param id Stable post identifier.
   * @param poster Public poster summary.
   * @param title Post title.
   * @param content Post content.
   * @param imagePath Internal image path.
   * @param topics Associated topic labels.
   * @param createdAt Creation timestamp.
   * @param updatedAt Last-update timestamp.
   */
  private constructor(
    readonly id: string,
    readonly poster: PostPoster,
    readonly title: string,
    readonly content: string,
    readonly imagePath: string,
    readonly topics: string[],
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}
}
