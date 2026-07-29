import { type ProfileRecord } from '../../../application/ports/profile-reader.port';

/**
 * HTTP response returned when one app-owned profile is read.
 */
export class GetProfileResponse {
  /**
   * Stable app user identifier that owns the profile.
   */
  id!: string;

  /**
   * Public profile name.
   */
  name!: string;

  /**
   * Builds the HTTP response DTO from the profile projection.
   *
   * @param profile App-owned profile projection.
   * @returns Response DTO ready for JSON serialization.
   */
  static fromProfile(profile: ProfileRecord): GetProfileResponse {
    return {
      id: profile.userId,
      name: profile.name,
    };
  }
}
