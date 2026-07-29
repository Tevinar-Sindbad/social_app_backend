import { Injectable, Inject } from '@nestjs/common';
import { UseCase } from '../../../../core/contracts/use-case';
import {
  POST_IMAGE_URL_SIGNER,
  type PostImageUrlSigner,
} from '../ports/post-image-url-signer.port';
import { POST_READER, type PostReader } from '../ports/post-reader.port';
import { PostNotFoundError } from '../errors/post-not-found';

/**
 * Application use case responsible for granting temporary access to one post
 * image.
 */
@Injectable()
export class GetPostImageUseCase implements UseCase<
  GetPostImageParams,
  PostImageRedirect
> {
  /**
   * Receives the capabilities required to look up the stored image key and
   * sign a temporary read URL.
   *
   * @param postReader Reads post image records from persistence.
   * @param postImageUrlSigner Generates temporary storage read URLs.
   */
  constructor(
    @Inject(POST_READER)
    private readonly postReader: PostReader,
    @Inject(POST_IMAGE_URL_SIGNER)
    private readonly postImageUrlSigner: PostImageUrlSigner,
  ) {}

  /**
   * Returns a signed URL for the requested post image.
   *
   * @param params Stable identifier of the target post.
   * @returns Redirect payload containing the temporary signed URL.
   * @throws {PostNotFoundError} Thrown when the post does not exist.
   */
  async execute(params: GetPostImageParams): Promise<PostImageRedirect> {
    const postImage = await this.postReader.findImageByPostId(params.postId);

    if (!postImage) {
      throw new PostNotFoundError();
    }

    const signedUrl = await this.postImageUrlSigner.signReadUrl({
      imageKey: postImage.imageKey,
      expiresInSeconds: 60,
    });

    return { signedUrl };
  }
}

/**
 * Input required to retrieve one post image.
 */
export type GetPostImageParams = {
  postId: string;
};

/**
 * Redirect target returned after a post image URL is signed.
 */
export type PostImageRedirect = {
  signedUrl: string;
};
