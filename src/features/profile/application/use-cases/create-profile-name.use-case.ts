import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from '../../../../core/contracts/use-case';
import { Name } from '../../domain/value-objects/name';
import {
  PROFILE_NAME_CREATOR,
  type CreatedProfileName,
  type ProfileNameCreator,
} from '../ports/profile-name-creator.port';

/**
 * Application use case responsible for creating an app user's first profile
 * name during onboarding.
 */
@Injectable()
export class CreateProfileNameUseCase implements UseCase<
  CreateProfileNameParams,
  CreatedProfileName
> {
  /**
   * Receives the persistence capability required to store the first profile
   * name for one app user.
   *
   * @param profileNameCreator Infrastructure port that persists profile names.
   */
  constructor(
    @Inject(PROFILE_NAME_CREATOR)
    private readonly profileNameCreator: ProfileNameCreator,
  ) {}

  /**
   * Creates the first profile name for one authenticated app user.
   *
   * @param params Authenticated app user id plus raw submitted name.
   * @returns The created profile-name projection.
   * @throws {InvalidNameError} Thrown when the submitted name is invalid.
   */
  async execute(params: CreateProfileNameParams): Promise<CreatedProfileName> {
    const name = Name.from(params.name);

    return this.profileNameCreator.createName({
      userId: params.userId,
      name: name.value,
    });
  }
}

/**
 * Input required to create one profile name.
 */
export type CreateProfileNameParams = {
  userId: string;
  name: string;
};
