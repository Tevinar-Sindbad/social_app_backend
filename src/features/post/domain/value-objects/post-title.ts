/**
 * Value object representing a post title in normalized form.
 */
export class PostTitle {
  /**
   * Creates a post title from an already-normalized string.
   *
   * Use {@link PostTitle.from} instead of calling the constructor directly.
   *
   * @param value Canonical post title used inside the application.
   */
  private constructor(readonly value: string) {}

  /**
   * Builds a post title from raw caller input.
   *
   * Surrounding whitespace is trimmed before the title is validated.
   *
   * @param raw Title submitted by the caller.
   * @returns A normalized post title.
   * @throws {InvalidPostTitleError} Thrown when the title is blank.
   */
  static from(raw: string): PostTitle {
    const value = raw.trim();

    // Reject blank titles
    if (!/\S/u.test(value)) {
      throw new InvalidPostTitleError();
    }

    return new PostTitle(value);
  }
}

/**
 * Signals that a submitted post title does not contain visible text.
 */
export class InvalidPostTitleError extends Error {
  /**
   * Creates a stable validation error for rejected post titles.
   */
  constructor() {
    super('Post title must not be blank');
  }
}
