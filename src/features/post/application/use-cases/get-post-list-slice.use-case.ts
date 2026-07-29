import { Injectable, Inject } from '@nestjs/common';
import { UseCase } from '../../../../core/contracts/use-case';
import { POST_READER, type PostReader } from '../ports/post-reader.port';
import { PostCursorPagination } from '../pagination/post.cursor';
import { Post } from '../../domain/entities/post';

/**
 * Application use case responsible for listing recent post slices.
 */
@Injectable()
export class GetPostListSliceUseCase implements UseCase<
  PostListSliceParams,
  PostListSliceResult
> {
  /**
   * Receives the capabilities required to read post slices.
   *
   * @param postReader Reads recent post records from persistence.
   */
  constructor(
    @Inject(POST_READER)
    private readonly postReader: PostReader,
  ) {}

  /**
   * Returns one cursor-based slice of posts ordered by recency.
   *
   * @param params Requested cursor and slice size.
   * @returns Post slice data ready for presentation.
   */
  async execute(params: PostListSliceParams): Promise<PostListSliceResult> {
    const pagination = PostCursorPagination.from(params.limit, params.cursor);

    const result = await this.postReader.findRecentSlice({
      // Retrieve limit + 1 element to evaluate if there are still other elements after limit
      limit: pagination.limit + 1,
      ...(pagination.cursor ? { cursor: pagination.cursor } : {}),
    });

    const visibleItems = result.items.slice(0, pagination.limit);
    const hasMore = result.items.length > pagination.limit;
    const lastVisibleItem = visibleItems.at(-1);
    const nextCursor =
      hasMore && lastVisibleItem
        ? PostCursorPagination.encodeCursor(
            lastVisibleItem.createdAt,
            lastVisibleItem.id,
          )
        : undefined;

    return {
      items: visibleItems,
      ...(nextCursor ? { nextCursor } : {}),
    };
  }
}

export type PostListSliceParams = {
  limit: number;
  cursor?: string;
};

export type PostListSliceResult = {
  items: Post[];
  nextCursor?: string;
};
