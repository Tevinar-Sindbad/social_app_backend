import { Injectable, Inject } from '@nestjs/common';
import { UseCase } from '../../../../core/contracts/use-case';
import { POST_READER, type PostReader } from '../ports/post-reader.port';
import { Post } from '../../domain/entities/post';
import { PostNotFoundError } from '../errors/post-not-found';

/**
 * Application use case responsible for retrieving one post by id.
 */
@Injectable()
export class GetPostByIdUseCase implements UseCase<string, Post> {
  /**
   * Receives the dependencies required to read one post.
   *
   * @param postReader Reads post records from persistence.
   */
  constructor(
    @Inject(POST_READER)
    private readonly postReader: PostReader,
  ) {}

  /**
   * Reads one post by its stable identifier.
   *
   * @param postId Stable post identifier.
   * @returns Post entity.
   * @throws {PostNotFoundError} Thrown when the requested post does not exist.
   */
  async execute(postId: string): Promise<Post> {
    const post = await this.postReader.findById(postId);

    if (!post) {
      throw new PostNotFoundError();
    }

    return post;
  }
}
