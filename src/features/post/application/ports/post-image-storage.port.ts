import { PostImage } from '../../domain/value-objects/post-image';

export const POST_IMAGE_STORAGE = Symbol('POST_IMAGE_STORAGE');

/**
 * Application port used to store and remove post image objects.
 */
export interface PostImageStorage {
  /**
   * Saves a post image and returns the storage key that should be persisted
   * with the post record.
   *
   * @param params Image data and owning post identifier.
   * @returns Stored image key.
   */
  save(params: SavePostImageParams): Promise<string>;

  /**
   * Removes a previously stored post image.
   *
   * @param key Storage object key to delete.
   */
  delete(key: string): Promise<void>;
}

/**
 * Data required to store a post image.
 */
export type SavePostImageParams = {
  postId: string;
  image: PostImage;
};
