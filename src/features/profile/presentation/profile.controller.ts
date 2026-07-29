import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthenticatedUser } from '../../../app/presentation/auth/decorators/authenticated-user';
import { AccessTokenGuard } from '../../../app/presentation/auth/guards/access-token.guard';
import { ApiStandardErrorResponses } from '../../../core/presentation/swagger/api-standard-error-responses.swagger';
import { CreateProfileNameUseCase } from '../application/use-cases/create-profile-name.use-case';
import { GetProfileUseCase } from '../application/use-cases/get-profile.use-case';
import { CreateProfileNameRequest } from './dto/requests/create-profile-name.request';
import { CreateProfileNameResponse } from './dto/responses/create-profile-name.response';
import { GetProfileResponse } from './dto/responses/get-profile.response';

/**
 * HTTP controller exposing profile endpoints.
 *
 * This presentation adapter is responsible for request validation and mapping
 * use-case results into response DTOs.
 */
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('profile')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
  }),
)
export class ProfileController {
  /**
   * Receives the profile use cases used by the controller actions.
   *
   * @param getProfileUseCase Profile application service for reading the
   * authenticated app user's current profile.
   * @param createProfileNameUseCase Profile application service for creating
   * one app-owned profile name.
   */
  constructor(
    private readonly getProfileUseCase: GetProfileUseCase,
    private readonly createProfileNameUseCase: CreateProfileNameUseCase,
  ) {}

  /**
   * Returns the current profile of the authenticated app user.
   *
   * This endpoint allows clients to distinguish "authenticated but not
   * onboarded yet" from "authenticated and ready", because users without a
   * profile row receive a stable `404 profile_not_found` response.
   *
   * @param auth Authenticated app user identity resolved by the access-token
   * guard.
   * @param auth.userId Stable identifier of the authenticated app user.
   * @returns HTTP response DTO containing the current app-owned profile.
   */
  @Get()
  @ApiStandardErrorResponses(HttpStatus.UNAUTHORIZED, HttpStatus.NOT_FOUND)
  async getProfile(
    @AuthenticatedUser()
    auth: {
      userId: string;
    },
  ): Promise<GetProfileResponse> {
    const profile = await this.getProfileUseCase.execute(auth.userId);
    return GetProfileResponse.fromProfile(profile);
  }

  /**
   * Creates the first profile name for the authenticated app user.
   *
   * @param body Validated profile-name creation request body.
   * @param auth Authenticated app user identity resolved by the access-token
   * guard.
   * @param auth.userId Stable identifier of the authenticated app user.
   * @returns HTTP response DTO containing the created profile name.
   */
  @Post('name')
  @HttpCode(HttpStatus.CREATED)
  @ApiStandardErrorResponses(
    HttpStatus.BAD_REQUEST,
    HttpStatus.UNAUTHORIZED,
    HttpStatus.CONFLICT,
  )
  async createProfileName(
    @Body() body: CreateProfileNameRequest,
    @AuthenticatedUser()
    auth: {
      userId: string;
    },
  ): Promise<CreateProfileNameResponse> {
    const profileName = await this.createProfileNameUseCase.execute({
      userId: auth.userId,
      name: body.name,
    });

    return CreateProfileNameResponse.fromCreatedProfileName(profileName);
  }
}
