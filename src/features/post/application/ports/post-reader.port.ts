import { type PostCursor } from '../pagination/post.cursor';
import { Post } from '../../domain/entities/post';

export const POST_READER = Symbol('POST_READER');

/**
 * Application port used to read recent post projections.
 */
export interface PostReader {
  /**
   * Reads one recent slice of posts ordered from most recent to least recent.
   *
   * @param params Cursor window requested by the caller.
   * @returns Current slice of posts.
   */
  findRecentSlice(params: FindRecentPostSliceParams): Promise<RecentPostsSlice>;

  /**
   * Returns the image record associated with one post.
   *
   * @param postId Stable post identifier.
   * @returns Post image record when found, otherwise null.
   */
  findImageByPostId(postId: string): Promise<PostImageRecord | null>;

  /**
   * Reads one post by its stable identifier.
   *
   * @param postId Stable post identifier.
   * @returns Post record when found, otherwise null.
   */
  findById(postId: string): Promise<Post | null>;
}

export type FindRecentPostSliceParams = {
  limit: number;
  cursor?: PostCursor;
};

export type RecentPostsSlice = {
  items: Post[];
};

export type PostImageRecord = {
  postId: string;
  imageKey: string;
};
