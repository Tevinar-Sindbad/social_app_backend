import { fileTypeFromBuffer } from 'file-type';

/**
 * Value object representing a validated post image file.
 */
export class PostImage {
  /**
   * Creates a post image from already-validated image data.
   *
   * Use {@link PostImage.from} instead of calling the constructor directly.
   *
   * @param buffer Exact image bytes accepted by the application.
   * @param contentType Detected MIME type for the image bytes.
   */
  private constructor(
    readonly buffer: Buffer,
    readonly contentType: string,
  ) {}

  /**
   * Builds a post image from raw uploaded bytes.
   *
   * The image must be non-empty and resolvable to one of the supported image
   * MIME types.
   *
   * @param imageBuffer Raw uploaded image bytes.
   * @returns A validated post image value object.
   * @throws {InvalidPostImageError} Thrown when the buffer is empty or cannot
   * be identified as a supported image.
   */
  static async from(imageBuffer: Buffer): Promise<PostImage> {
    if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
      throw new InvalidPostImageError(
        `Image data is not a valid non-empty buffer`,
      );
    }

    const detected = await fileTypeFromBuffer(imageBuffer);

    if (
      !detected ||
      !new Set(['image/jpeg', 'image/png', 'image/webp']).has(detected.mime)
    ) {
      throw new InvalidPostImageError(
        `Image data is not a valid supported image type. Current image buffer type: ${detected!.mime}`,
      );
    }

    return new PostImage(imageBuffer, detected.mime);
  }
}

/**
 * Signals that the submitted post image cannot be accepted.
 */
export class InvalidPostImageError extends Error {}
