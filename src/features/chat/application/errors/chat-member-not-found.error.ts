/**
 * Signals that one requested chat member does not exist.
 */
export class ChatMemberNotFoundError extends Error {
  /**
   * Creates a stable chat-member error message suitable for client-facing
   * missing-user failures.
   */
  constructor() {
    super('Chat member not found');
  }
}
