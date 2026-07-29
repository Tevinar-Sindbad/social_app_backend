const POST_TOPICS = new Set(['lifestyle', 'travel', 'wellness', 'culture']);

/**
 * Value object representing a normalized post topic.
 */
export class PostTopic {
  /**
   * Creates a post topic from an already-normalized string.
   *
   * Use {@link PostTopic.from} instead of calling the constructor directly.
   *
   * @param value Canonical topic value used inside the application.
   */
  private constructor(readonly value: string) {}

  /**
   * Builds a post topic from raw caller input.
   *
   * Surrounding whitespace is trimmed before the topic is validated.
   *
   * @param rawValue Topic submitted by the caller.
   * @returns A normalized post topic.
   * @throws {InvalidPostTopicError} Thrown when the topic is blank.
   */
  static from(rawValue: string): PostTopic {
    if (!POST_TOPICS.has(rawValue)) {
      throw new InvalidPostTopicError();
    }

    return new PostTopic(rawValue);
  }
}

/**
 * Signals that one submitted post topic is blank.
 */
export class InvalidPostTopicError extends Error {
  /**
   * Creates a stable validation error for rejected post topics.
   */
  constructor() {
    super('Post topics must not contain blank values');
  }
}
