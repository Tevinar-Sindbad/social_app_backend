/**
 * Domain entity representing the public post poster summary.
 */
export class PostPoster {
  /**
   * Creates one immutable poster summary.
   *
   * @param params Poster data.
   * @param params.id Stable poster identifier.
   * @param params.name Public poster display name.
   * @returns A post poster entity.
   */
  static create(params: { id: string; name: string }): PostPoster {
    return new PostPoster(params.id, params.name);
  }

  /**
   * Stores immutable poster state.
   *
   * @param id Stable poster identifier.
   * @param name Public poster display name.
   */
  private constructor(
    readonly id: string,
    readonly name: string,
  ) {}
}
