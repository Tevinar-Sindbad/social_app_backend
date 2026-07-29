export enum EnvVariables {
  AppEnv = 'APP_ENV',
  LogLevel = 'LOG_LEVEL',

  Port = 'PORT',
  ApiBaseUrl = 'API_BASE_URL',

  PostgresHost = 'POSTGRES_HOST',
  PostgresPort = 'POSTGRES_PORT',
  PostgresDb = 'POSTGRES_DB',
  PostgresUser = 'POSTGRES_USER',

  GoogleCloudProjectId = 'GOOGLE_CLOUD_PROJECT_ID',
  GcsBucketName = 'GCS_BUCKET_NAME',
  FakeGcsHost = 'FAKE_GCS_HOST',
  FakeGcsPort = 'FAKE_GCS_PORT',
  SentryDsn = 'SENTRY_DSN',
  SentryTracesSampleRate = 'SENTRY_TRACES_SAMPLE_RATE',
  SentryRelease = 'SENTRY_RELEASE',

  SupabaseAuthUrl = 'SUPABASE_AUTH_URL',
  LocalSupabasePublishableKey = 'LOCAL_SUPABASE_PUBLISHABLE_KEY',
}
