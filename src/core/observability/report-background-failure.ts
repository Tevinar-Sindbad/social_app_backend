import * as Sentry from '@sentry/nestjs';
import { PinoLogger } from 'nestjs-pino';

type ReportBackgroundFailureParams = {
  logger: PinoLogger;
  service: string;
  error: unknown;
  message: string;
};

/**
 * Logs one unexpected background failure and forwards it to Sentry.
 *
 * @param params Failure payload.
 * @param params.logger Pino logger bound to the current service.
 * @param params.service Service name used in observability metadata.
 * @param params.error Unknown failure value.
 * @param params.message Human-readable failure message.
 */
export function reportBackgroundFailure(
  params: ReportBackgroundFailureParams,
): void {
  let stackTrace: string | undefined;

  if (params.error instanceof Error) {
    stackTrace = params.error.stack;
  }

  params.logger.error(params.message, stackTrace);

  if (Sentry.isEnabled()) {
    Sentry.captureException(params.error, {
      contexts: {
        backgroundFailure: {
          message: params.message,
          service: params.service,
        },
      },
    });
  }
}
