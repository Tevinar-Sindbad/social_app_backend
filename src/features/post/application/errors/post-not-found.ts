/**
 * Signals that the requested post does not exist.
 */
export class PostNotFoundError extends Error {
  /**
   * Creates a stable not-found error for missing posts.
   */
  constructor() {
    super('Post not found');
  }
}
