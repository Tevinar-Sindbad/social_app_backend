export const AUTH_IDENTITY_SYNCER = Symbol('AUTH_IDENTITY_SYNCER');

/**
 * App user returned after syncing one Supabase identity.
 */
export type SyncedAuthIdentityUser = {
  userId: string;
  email: string;
};

/**
 * Application port used to create or link one Supabase identity to one app
 * user.
 */
export interface AuthIdentitySyncer {
  /**
   * Synchronizes one Supabase identity into the app auth model.
   *
   * Behavior:
   * - returns the already-linked app user when the identity already exists
   *   and refreshes its app email from the trusted identity claims
   * - otherwise creates a new app user and links the identity
   * - rejects when the trusted identity email is already owned by another
   *   app user that is not linked to this identity
   *
   * @param params Supabase identity payload.
   * @returns The app user that owns the identity after synchronization.
   * @throws {AuthIdentityEmailConflictError} when the trusted identity
   * email is already owned by a different app user.
   */
  sync(params: {
    subject: string;
    email: string;
  }): Promise<SyncedAuthIdentityUser>;
}
