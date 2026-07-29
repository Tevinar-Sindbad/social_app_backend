import { Post } from '../../domain/entities/post';

export const POST_CREATOR = Symbol('POST_CREATOR');

/**
 * Application port used to persist post records.
 */
export interface PostCreator {
  /**
   * Persists a newly created post record.
   *
   * @param params Post data to store.
   * @returns The outcome of the creation attempt.
   */
  create(params: CreatePostRecordParams): Promise<Post>;
}

/**
 * Data required to create a post record.
 */
export type CreatePostRecordParams = {
  id: string;
  posterId: string;
  title: string;
  content: string;
  imageKey: string;
  topics: string[];
};

/**
 * Stable post creation result names.
 */
export enum CreatePostRecordResult {
  CREATED = 'created',
  POSTER_NOT_FOUND = 'poster_not_found',
}
