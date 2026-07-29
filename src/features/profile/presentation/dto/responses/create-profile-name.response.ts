import { type CreatedProfileName } from '../../../application/ports/profile-name-creator.port';

/**
 * HTTP response returned after creating one app profile name.
 */
export class CreateProfileNameResponse {
  /**
   * Stable app user identifier that owns the created profile.
   */
  id!: string;

  /**
   * Public profile name.
   */
  name!: string;

  /**
   * Builds the HTTP response DTO from the created profile-name payload.
   *
   * @param profileName Created profile-name projection.
   * @returns Response DTO ready for JSON serialization.
   */
  static fromCreatedProfileName(
    profileName: CreatedProfileName,
  ): CreateProfileNameResponse {
    return {
      id: profileName.userId,
      name: profileName.name,
    };
  }
}
