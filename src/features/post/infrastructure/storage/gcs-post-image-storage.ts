import { Injectable } from '@nestjs/common';
import { StorageService } from '../../../../core/storage/storage.service';
import {
  type PostImageStorage,
  type SavePostImageParams,
} from '../../application/ports/post-image-storage.port';

/**
 * Google Cloud Storage-backed implementation of post image storage.
 */
@Injectable()
export class GcsPostImageStorage implements PostImageStorage {
  /**
   * Receives the shared storage service used to access the configured bucket.
   *
   * @param storage Nest-injected Google Cloud Storage wrapper.
   */
  constructor(private readonly storage: StorageService) {}

  /**
   * Saves the image object under a key derived from the owning post id.
   *
   * @param params Image data and post identifier.
   * @returns Stored image key.
   */
  async save(params: SavePostImageParams): Promise<string> {
    const key = `posts/${params.postId}/image`;
    const file = this.storage.bucket().file(key);

    await file.save(params.image.buffer, {
      contentType: params.image.contentType,
      resumable: false,
    });

    return key;
  }

  /**
   * Deletes a post image object if it exists.
   *
   * @param key Storage object key to remove.
   */
  async delete(key: string): Promise<void> {
    await this.storage.bucket().file(key).delete({
      ignoreNotFound: true,
    });
  }
}
