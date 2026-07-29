/**
 * Signals that one Supabase identity cannot be synchronized because its email
 * address is already owned by another app user.
 */
export class AuthIdentityEmailConflictError extends Error {
  /**
   * Creates a stable conflict message suitable for client-facing auth errors.
   */
  constructor() {
    super(
      'An app user with this email already exists and cannot be linked automatically',
    );
  }
}
