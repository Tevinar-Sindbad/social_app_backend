export const POST_IMAGE_URL_SIGNER = Symbol('POST_IMAGE_URL_SIGNER');

/**
 * Application port used to generate temporary read URLs for private post
 * images.
 */
export interface PostImageUrlSigner {
  /**
   * Signs a temporary URL that allows one client to read a private image.
   *
   * @param params Storage object key and expiration settings.
   * @returns Temporary signed URL for image download.
   */
  signReadUrl(params: {
    imageKey: string;
    expiresInSeconds: number;
  }): Promise<string>;
}
