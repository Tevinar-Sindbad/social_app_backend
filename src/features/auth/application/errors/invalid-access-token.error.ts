/**
 * Signals that the submitted access token is invalid.
 */
export class InvalidAccessTokenError extends Error {
  /**
   * Creates a stable access-token error message suitable for client-facing
   * authentication failures.
   */
  constructor() {
    super('Invalid access token');
  }
}
