/**
 * Immutable post-specific cursor pagination value object.
 */
export class PostCursorPagination {
  /**
   * Builds one immutable cursor-pagination window.
   *
   * @param limit Maximum number of posts to read in the current slice.
   * @param cursor Optional decoded cursor describing the current slice start.
   */
  private constructor(
    readonly limit: number,
    readonly cursor?: PostCursor,
  ) {}

  /**
   * Validates one cursor-pagination request and decodes its cursor when present.
   *
   * @param limit Maximum number of posts requested.
   * @param encodedCursor Opaque cursor returned by a previous response.
   * @returns Validated pagination object ready for querying persistence.
   */
  static from(limit: number, encodedCursor?: string): PostCursorPagination {
    if (!Number.isInteger(limit) || limit < MIN_LIMIT || limit > MAX_LIMIT) {
      throw new InvalidPostCursorError(
        `Limit must be an integer between ${MIN_LIMIT} and ${MAX_LIMIT}`,
      );
    }

    if (!encodedCursor) {
      return new PostCursorPagination(limit);
    }

    return new PostCursorPagination(limit, this.decodeCursor(encodedCursor));
  }

  /**
   * Encodes one cursor payload into the opaque string returned to API clients.
   *
   * @param createdAt Creation timestamp of the last post in the current slice.
   * @param id Stable identifier of the last post in the current slice.
   * @returns Base64-encoded cursor token.
   */
  static encodeCursor(createdAt: Date, id: string): string {
    return Buffer.from(
      JSON.stringify({
        createdAt: createdAt.toISOString(),
        id,
      } satisfies EncodedPostCursor),
    ).toString('base64');
  }

  /**
   * Decodes one opaque cursor token into the typed position used by queries.
   *
   * @param encodedCursor Base64-encoded cursor token supplied by the client.
   * @returns Decoded cursor position.
   * @throws {InvalidPostCursorError} Thrown when the token cannot be decoded
   *   into a valid post cursor.
   */
  private static decodeCursor(encodedCursor: string): PostCursor {
    try {
      const decoded = JSON.parse(
        Buffer.from(encodedCursor, 'base64').toString('utf8'),
      ) as Partial<EncodedPostCursor>;

      if (
        typeof decoded.createdAt !== 'string' ||
        typeof decoded.id !== 'string' ||
        decoded.id.length === 0
      ) {
        throw new InvalidPostCursorError('Cursor is malformed');
      }

      const createdAt = new Date(decoded.createdAt);

      if (Number.isNaN(createdAt.getTime())) {
        throw new InvalidPostCursorError('Cursor is malformed');
      }

      return {
        createdAt,
        id: decoded.id,
      };
    } catch (error) {
      if (error instanceof InvalidPostCursorError) {
        throw error;
      }

      throw new InvalidPostCursorError('Cursor is malformed');
    }
  }
}

export type PostCursor = {
  createdAt: Date;
  id: string;
};

type EncodedPostCursor = {
  createdAt: string;
  id: string;
};

export const MIN_LIMIT = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

/**
 * Signals that submitted post cursor values cannot be accepted.
 */
export class InvalidPostCursorError extends Error {}
