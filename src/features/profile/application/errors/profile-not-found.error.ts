/**
 * Signals that the authenticated app user does not own any profile row yet.
 */
export class ProfileNotFoundError extends Error {
  /**
   * Creates a stable not-found error for missing profiles.
   */
  constructor() {
    super('Profile not found');
  }
}
