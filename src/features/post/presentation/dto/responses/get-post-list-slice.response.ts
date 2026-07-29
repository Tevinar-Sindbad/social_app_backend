import { type PostListSliceResult } from '../../../application/use-cases/get-post-list-slice.use-case';
import { GetPostResponse } from './get-post.response';

/**
 * HTTP response body returned by the cursor-based post list endpoint.
 */
export class GetPostListSliceResponse {
  items!: GetPostResponse[];
  nextCursor?: string;

  /**
   * Builds the HTTP response DTO from the application-layer slice result.
   *
   * @param slice Cursor-based post result returned by the use case.
   * @param apiBaseUrl Public API base URL.
   * @returns Response DTO ready for JSON serialization.
   */
  static fromPostListSlice(
    slice: PostListSliceResult,
    apiBaseUrl: string,
  ): GetPostListSliceResponse {
    return {
      items: slice.items.map((post) =>
        GetPostResponse.fromPost(post, apiBaseUrl),
      ),
      ...(slice.nextCursor ? { nextCursor: slice.nextCursor } : {}),
    };
  }
}
