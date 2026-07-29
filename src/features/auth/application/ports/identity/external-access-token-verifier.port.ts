export const EXTERNAL_ACCESS_TOKEN_VERIFIER = Symbol(
  'EXTERNAL_ACCESS_TOKEN_VERIFIER',
);

/**
 * Verified Supabase identity claims extracted from one trusted access token.
 */
export type ExternalIdentityClaims = {
  subject: string;
  email: string;
};

/**
 * Application port used to verify Supabase access tokens.
 */
export interface ExternalAccessTokenVerifier {
  /**
   * Verifies one Supabase access token.
   *
   * @param token Raw Supabase access token.
   * @returns Verified Supabase identity claims.
   * @throws {InvalidAccessTokenError} when the token is invalid,
   * expired, or unexpected.
   */
  verify(token: string): Promise<ExternalIdentityClaims>;
}
