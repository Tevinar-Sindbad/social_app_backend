import { Transform } from 'class-transformer';
import { IsArray, IsString, MinLength } from 'class-validator';

/**
 * HTTP request body accepted by the create-post endpoint.
 */
export class CreatePostRequest {
  /**
   * Post title submitted by the caller.
   */
  @IsString()
  @MinLength(1)
  title!: string;

  /**
   * Post content submitted by the caller.
   */
  @IsString()
  @MinLength(1)
  content!: string;

  /**
   * Topic names submitted for the post.
   */
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value as string[];
    }

    if (typeof value === 'string') {
      return [value];
    }

    return [];
  })
  @IsArray()
  @IsString({ each: true })
  topics!: string[];
}
