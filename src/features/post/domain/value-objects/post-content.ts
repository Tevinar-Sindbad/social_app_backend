/**
 * Value object representing post content.
 */
export class PostContent {
  /**
   * Creates post content from an already-validated string.
   *
   * Use {@link PostContent.from} instead of calling the constructor directly.
   *
   * @param value Exact post content stored inside the application.
   */
  private constructor(readonly value: string) {}

  /**
   * Builds post content from raw caller input.
   *
   * Content is preserved exactly as submitted once it passes the visible-text
   * validation.
   *
   * @param raw Content submitted by the caller.
   * @returns Validated post content.
   * @throws {InvalidPostContentError} Thrown when the content is blank.
   */
  static from(raw: string): PostContent {
    // Reject blank content
    if (!/\S/u.test(raw)) {
      throw new InvalidPostContentError();
    }

    return new PostContent(raw);
  }
}

/**
 * Signals that submitted post content does not contain visible text.
 */
export class InvalidPostContentError extends Error {
  /**
   * Creates a stable validation error for rejected post content.
   */
  constructor() {
    super('Post content must not be blank');
  }
}
