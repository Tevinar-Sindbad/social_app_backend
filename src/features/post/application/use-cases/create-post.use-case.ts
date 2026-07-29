import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { UseCase } from '../../../../core/contracts/use-case';
import { PostContent } from '../../domain/value-objects/post-content';
import { PostImage } from '../../domain/value-objects/post-image';
import { PostTitle } from '../../domain/value-objects/post-title';
import { PostTopic } from '../../domain/value-objects/post-topic';
import { Post } from '../../domain/entities/post';
import { POST_CREATOR, type PostCreator } from '../ports/post-creator.port';
import {
  POST_IMAGE_STORAGE,
  type PostImageStorage,
} from '../ports/post-image-storage.port';

/**
 * Application use case responsible for creating a post post and storing its
 * image object.
 */
@Injectable()
export class CreatePostUseCase implements UseCase<CreatePostParams, Post> {
  /**
   * Receives the capabilities required to authenticate the caller, store a
   * post image, and persist the post record.
   *
   * @param postCreator Persists the post record.
   * @param postImageStorage Stores and removes post image objects.
   */
  constructor(
    @Inject(POST_CREATOR)
    private readonly postCreator: PostCreator,
    @Inject(POST_IMAGE_STORAGE)
    private readonly postImageStorage: PostImageStorage,
  ) {}

  /**
   * Creates a new post record for the authenticated caller.
   *
   * The image is saved first so the resulting storage key can be committed with
   * the post row. If database creation fails after the upload succeeds, the use
   * case makes a best-effort attempt to remove the uploaded image.
   *
   * @param params Post data submitted by the caller.
   * @returns The created post projection.
   * @throws {InvalidAccessTokenError} Thrown when the access token is invalid.
   * @throws {InvalidPostTitleError} Thrown when title is blank.
   * @throws {InvalidPostContentError} Thrown when content is blank.
   * @throws {InvalidPostImageError} Thrown when image data is empty or not an
   * accepted image content type.
   * @throws {InvalidPostTopicError} Thrown when topics contain blank values.
   * @throws {PostPosterNotFoundError} Thrown when no user owns the token's
   * authenticated identifier.
   */
  async execute(params: CreatePostParams): Promise<Post> {
    const postId = randomUUID();
    const title = PostTitle.from(params.title);
    const content = PostContent.from(params.content);
    const topics = params.topics.map((topic) => PostTopic.from(topic));
    const image = await PostImage.from(params.imageBuffer);
    const imageKey = await this.postImageStorage.save({
      postId,
      image,
    });

    try {
      return await this.postCreator.create({
        id: postId,
        posterId: params.userId,
        title: title.value,
        content: content.value,
        imageKey,
        topics: topics.map((topic) => topic.value),
      });
    } catch (error: unknown) {
      await this.postImageStorage.delete(imageKey);
      throw error;
    }
  }
}

/**
 * Input required to create a post.
 */
export type CreatePostParams = {
  userId: string;
  title: string;
  content: string;
  imageBuffer: Buffer;
  topics: string[];
};
