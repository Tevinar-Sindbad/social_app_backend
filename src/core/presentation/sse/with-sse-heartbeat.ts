import { MessageEvent } from '@nestjs/common';
import { Observable, interval, map, merge } from 'rxjs';

/**
 * Public SSE event type emitted periodically to keep otherwise idle streams
 * active across proxies and other intermediaries.
 */
export const SSE_HEARTBEAT_EVENT_TYPE = 'heartbeat';

const SSE_HEARTBEAT_INTERVAL_MS = 15_000;

/**
 * Merges one periodic heartbeat event into an existing SSE message stream.
 *
 * The heartbeat is a normal SSE event because Nest's native `@Sse()` support
 * serializes `MessageEvent` objects rather than raw comment frames.
 *
 * @param source$ Existing SSE message stream.
 * @returns Observable stream containing both business events and heartbeats.
 */
export function withSseHeartbeat(
  source$: Observable<MessageEvent>,
): Observable<MessageEvent> {
  const heartbeat$ = interval(SSE_HEARTBEAT_INTERVAL_MS).pipe(
    map((): MessageEvent => ({
      type: SSE_HEARTBEAT_EVENT_TYPE,
      // Keep the payload trivial so clients can ignore it cheaply.
      data: {},
    })),
  );

  return merge(source$, heartbeat$);
}
