export const PROFILE_READER = Symbol('PROFILE_READER');

/**
 * Stable app-owned profile projection returned by profile reads.
 */
export type ProfileRecord = {
  userId: string;
  name: string;
};

/**
 * Application port used to read one app user's profile.
 */
export interface ProfileReader {
  /**
   * Returns the profile owned by one app user.
   *
   * @param userId Stable app user identifier.
   * @returns Profile projection when found, otherwise null.
   */
  findByUserId(userId: string): Promise<ProfileRecord | null>;
}
