/**
 * Signals that the authenticated app user already owns a profile row.
 */
export class ProfileAlreadyExistsError extends Error {
  /**
   * Creates a stable conflict error for duplicate profile creation attempts.
   */
  constructor() {
    super('Profile already exists');
  }
}
