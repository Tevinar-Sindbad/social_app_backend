import {
  Controller,
  UsePipes,
  ValidationPipe,
  Post,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  Body,
  UploadedFile,
  BadRequestException,
  Get,
  Query,
  Param,
  Res,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { EnvVariables } from '../../../core/config/env-variables';
import { ApiStandardErrorResponses } from '../../../core/presentation/swagger/api-standard-error-responses.swagger';
import { CreatePostUseCase } from '../application/use-cases/create-post.use-case';
import { CreatePostRequest } from './dto/requests/create-post.request';
import { GetPostImageUseCase } from '../application/use-cases/get-post-image.use-case';
import { GetPostByIdUseCase } from '../application/use-cases/get-post-by-id.use-case';
import { GetPostListSliceRequest } from './dto/requests/get-post-list-slice.request';
import { GetPostResponse } from './dto/responses/get-post.response';
import { GetPostListSliceResponse } from './dto/responses/get-post-list-slice.response';
import { GetPostListSliceUseCase } from '../application/use-cases/get-post-list-slice.use-case';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { AuthenticatedUser } from '../../../app/presentation/auth/decorators/authenticated-user';
import { AccessTokenGuard } from '../../../app/presentation/auth/guards/access-token.guard';

/**
 * HTTP controller exposing post endpoints.
 *
 * This presentation adapter is responsible for request validation, file
 * extraction, and mapping use-case results into response DTOs.
 */
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('posts')
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
  }),
)
export class PostController {
  /**
   * Receives the post use cases used by the controller actions.
   *
   * @param createPostUseCase Post application service for post creation.
   * @param getPostListSliceUseCase Post application service for listing post slices.
   * @param getPostImageUseCase Post application service for resolving post image redirects.
   * @param getPostByIdUseCase Post application service for retrieving one post by id.
   * @param configService Reads runtime configuration values.
   */
  constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly getPostListSliceUseCase: GetPostListSliceUseCase,
    private readonly getPostImageUseCase: GetPostImageUseCase,
    private readonly getPostByIdUseCase: GetPostByIdUseCase,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Creates a post for the authenticated caller.
   *
   * The endpoint accepts multipart form data so text fields and the uploaded
   * image can be submitted in one request.
   *
   * @param body Validated post creation request body.
   * @param image Uploaded image file extracted from the multipart request.
   * @param auth Authenticated user identity resolved by the access-token guard.
   * @param auth.userId Stable identifier of the authenticated post author.
   * @returns HTTP response DTO containing the created post data.
   */
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title', 'content', 'topics', 'image'],
      properties: {
        title: { type: 'string' },
        content: { type: 'string' },
        topics: {
          type: 'array',
          items: { type: 'string' },
        },
        image: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiStandardErrorResponses(HttpStatus.BAD_REQUEST, HttpStatus.UNAUTHORIZED)
  @UseInterceptors(FileInterceptor('image'))
  async createPost(
    @Body() body: CreatePostRequest,
    @UploadedFile() image: Express.Multer.File | undefined,
    @AuthenticatedUser()
    auth: { userId: string },
  ): Promise<GetPostResponse> {
    if (!image?.buffer) {
      throw new BadRequestException('Image file is required');
    }

    const post = await this.createPostUseCase.execute({
      userId: auth.userId,
      title: body.title,
      content: body.content,
      imageBuffer: image.buffer,
      topics: body.topics,
    });

    return GetPostResponse.fromPost(post, this.apiBaseUrl);
  }

  /**
   * Returns one cursor-based slice of posts for the submitted query.
   *
   * @param query Validated cursor-pagination query string.
   * @returns HTTP response DTO containing the requested post slice.
   */
  @ApiStandardErrorResponses(HttpStatus.BAD_REQUEST, HttpStatus.UNAUTHORIZED)
  @Get()
  async getPostListSlice(
    @Query() query: GetPostListSliceRequest,
  ): Promise<GetPostListSliceResponse> {
    const slice = await this.getPostListSliceUseCase.execute({
      limit: query.limit,
      ...(query.cursor ? { cursor: query.cursor } : {}),
    });

    return GetPostListSliceResponse.fromPostListSlice(slice, this.apiBaseUrl);
  }

  /**
   * Redirects the caller to a temporary signed URL for one post image.
   *
   * @param postId Stable identifier of the target post.
   * @param response Express response object used to send the redirect.
   */
  @ApiStandardErrorResponses(HttpStatus.UNAUTHORIZED, HttpStatus.NOT_FOUND)
  @Get(':postId/image')
  async getPostImage(
    @Param('postId') postId: string,
    @Res() response: Response,
  ): Promise<void> {
    const result = await this.getPostImageUseCase.execute({ postId });
    response.redirect(HttpStatus.TEMPORARY_REDIRECT, result.signedUrl);
  }

  /**
   * Returns one post by its stable identifier.
   *
   * @param postId Stable UUIDv4 post identifier.
   * @returns HTTP response DTO containing the requested post.
   */
  @ApiStandardErrorResponses(
    HttpStatus.BAD_REQUEST,
    HttpStatus.UNAUTHORIZED,
    HttpStatus.NOT_FOUND,
  )
  @Get(':postId')
  async getPostById(
    @Param('postId', new ParseUUIDPipe({ version: '4' })) postId: string,
  ): Promise<GetPostResponse> {
    const post = await this.getPostByIdUseCase.execute(postId);
    return GetPostResponse.fromPost(post, this.apiBaseUrl);
  }

  /**
   * Returns the public API base URL used to build absolute post image
   * redirect URLs.
   *
   * @returns Public API base URL.
   */
  private get apiBaseUrl(): string {
    return this.configService.getOrThrow<string>(EnvVariables.ApiBaseUrl);
  }
}
