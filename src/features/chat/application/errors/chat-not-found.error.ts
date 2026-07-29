/**
 * Signals that the requested chat does not exist or is not visible to the
 * caller.
 */
export class ChatNotFoundError extends Error {
  /**
   * Creates a stable chat-not-found error message suitable for client-facing
   * write failures.
   */
  constructor() {
    super('Chat not found');
  }
}
