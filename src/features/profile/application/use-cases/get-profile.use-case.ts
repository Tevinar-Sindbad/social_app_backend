import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from '../../../../core/contracts/use-case';
import { ProfileNotFoundError } from '../errors/profile-not-found.error';
import {
  PROFILE_READER,
  type ProfileReader,
  type ProfileRecord,
} from '../ports/profile-reader.port';

/**
 * Application use case responsible for retrieving one authenticated app user's
 * profile.
 */
@Injectable()
export class GetProfileUseCase implements UseCase<string, ProfileRecord> {
  /**
   * Receives the persistence capability required to read one app profile.
   *
   * @param profileReader Infrastructure port that reads app profiles.
   */
  constructor(
    @Inject(PROFILE_READER)
    private readonly profileReader: ProfileReader,
  ) {}

  /**
   * Reads the profile owned by one authenticated app user.
   *
   * @param userId Stable authenticated app user identifier.
   * @returns The app-owned profile projection.
   * @throws {ProfileNotFoundError} Thrown when the app user has not completed
   * onboarding yet.
   */
  async execute(userId: string): Promise<ProfileRecord> {
    const profile = await this.profileReader.findByUserId(userId);

    if (!profile) {
      throw new ProfileNotFoundError();
    }

    return profile;
  }
}
