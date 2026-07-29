import { IsString, MinLength } from 'class-validator';

/**
 * HTTP request body accepted by the profile-name creation endpoint.
 */
export class CreateProfileNameRequest {
  /**
   * Public profile name chosen by the authenticated app user.
   */
  @IsString()
  @MinLength(1)
  name!: string;
}
