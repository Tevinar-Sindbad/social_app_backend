export const PROFILE_NAME_CREATOR = Symbol('PROFILE_NAME_CREATOR');

/**
 * Application port used to persist an app user's first profile name.
 */
export interface ProfileNameCreator {
  /**
   * Creates the initial profile name for one app user.
   *
   * @param params App user id plus validated profile name.
   * @returns The newly created profile-name projection.
   */
  createName(params: {
    userId: string;
    name: string;
  }): Promise<CreatedProfileName>;
}

/**
 * Data required to create one profile name record.
 */
export type CreateProfileNameParams = {
  userId: string;
  name: string;
};

/**
 * Stable shape returned after a profile name is created.
 */
export type CreatedProfileName = {
  userId: string;
  name: string;
};
