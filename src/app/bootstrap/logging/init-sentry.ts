import { config as loadEnv } from 'dotenv';
import * as Sentry from '@sentry/nestjs';
import { EnvVariables } from '../../../core/config/env-variables';
import { AppEnv } from '../../../core/config/app-env-enum';

// This module is imported before the Nest bootstrap so Sentry is initialized
// as early as possible, including for startup failures that happen before the
// app and its DI-managed logger are fully available.

loadEnv({ path: '.env' });

const sentryDsn = process.env[EnvVariables.SentryDsn];

if (sentryDsn !== undefined && sentryDsn !== '') {
  Sentry.init({
    dsn: sentryDsn,
    environment: process.env[EnvVariables.AppEnv] ?? AppEnv.Local,
    release: process.env[EnvVariables.SentryRelease],
    tracesSampleRate: readTracesSampleRate(),
  });
}

/**
 * Reads the Sentry trace sample rate from the environment in a safe way.
 *
 * Sentry expects a numeric sampling ratio between `0` and `1`. This helper
 * validates the configured value and falls back to `0` when the variable is
 * missing or malformed so application startup never fails because of tracing
 * configuration.
 *
 * @returns A valid Sentry trace sample rate between `0` and `1`.
 */
function readTracesSampleRate(): number {
  const rawValue = process.env[EnvVariables.SentryTracesSampleRate];

  if (rawValue === undefined) {
    return 0;
  }

  const parsedValue = Number(rawValue);

  if (Number.isFinite(parsedValue) && parsedValue >= 0 && parsedValue <= 1) {
    return parsedValue;
  }

  return 0;
}
