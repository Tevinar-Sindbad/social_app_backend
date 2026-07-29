import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet, errors, jwtVerify } from 'jose';
import { AppEnv } from '../../../../core/config/app-env-enum';
import { EnvVariables } from '../../../../core/config/env-variables';
import { InvalidAccessTokenError } from '../../application/errors/invalid-access-token.error';
import {
  type ExternalAccessTokenVerifier,
  type ExternalIdentityClaims,
} from '../../application/ports/identity/external-access-token-verifier.port';

type SupabaseAccessTokenPayload = {
  sub: string;
  email: string;
};

/**
 * Supabase-backed verifier for access tokens presented to the backend's
 * protected routes.
 */
@Injectable()
export class SupabaseAccessTokenVerifier implements ExternalAccessTokenVerifier {
  /**
   * Normalized Supabase Auth base URL.
   */
  private readonly authUrl: string;

  /**
   * Runtime environment used to select local vs hosted verification mode.
   */
  private readonly environment: AppEnv;

  /**
   * Publishable key used only by local auth-server verification mode.
   */
  private readonly localSupabasePublishableKey: string | null;

  /**
   * Cached JWKS resolver bound to the configured Supabase Auth base URL.
   */
  private readonly jwks: ReturnType<typeof createRemoteJWKSet>;

  /**
   * Receives runtime config required to validate Supabase-issued access
   * tokens.
   *
   * @param configService Nest config service.
   */
  constructor(private readonly configService: ConfigService) {
    this.authUrl = normalizeAuthUrl(
      this.configService.getOrThrow<string>(EnvVariables.SupabaseAuthUrl),
    );
    this.environment = this.configService.getOrThrow<AppEnv>(
      EnvVariables.AppEnv,
    );
    this.localSupabasePublishableKey =
      this.environment === AppEnv.Local
        ? this.configService.getOrThrow<string>(
            EnvVariables.LocalSupabasePublishableKey,
          )
        : null;
    // Builds a function that retrieves the Supabase JWKS (Json Web Keys Set),
    // which contains the public keys for JWT signature verification
    this.jwks = createRemoteJWKSet(
      new URL('.well-known/jwks.json', this.authUrl),
    );
  }

  /**
   * Verifies one Supabase access token and extracts its Supabase identity
   * claims.
   *
   * @param token Raw access token submitted by the client.
   * @returns Verified Supabase identity claims.
   * @throws {InvalidAccessTokenError} Thrown when verification fails.
   */
  async verify(token: string): Promise<ExternalIdentityClaims> {
    if (this.environment === AppEnv.Local) {
      return this.verifyWithLocalSupabase(token);
    }

    return this.verifyWithRemoteSupabaseJwks(token);
  }

  /**
   * Verifies one local-development access token by asking the local Supabase
   * Auth server to validate it and return the authenticated user payload.
   *
   * @param token Raw access token submitted by the client.
   * @returns Verified Supabase identity claims.
   * @throws {InvalidAccessTokenError} Thrown when verification fails.
   */
  private async verifyWithLocalSupabase(
    token: string,
  ): Promise<ExternalIdentityClaims> {
    const response = await fetch(new URL('user', this.authUrl), {
      headers: {
        apikey: this.localSupabasePublishableKey ?? '',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new InvalidAccessTokenError();
    }

    const payload: unknown = await response.json();

    if (!hasSupabaseAuthUserResponse(payload)) {
      throw new Error(
        'Supabase Auth user response is missing required fields.',
      );
    }

    return {
      subject: payload.id,
      email: payload.email,
    };
  }

  /**
   * Verifies one non-local access token against the Supabase project's JWKS.
   *
   * For non-local environments, we prefer JWKS verification over the local
   * Auth-server validation strategy because JWKS makes token verification
   * mostly local to the backend, rather than requiring a remote validation
   * call for each request. This usually reduces latency.
   *
   * @param token Raw access token submitted by the client.
   * @returns Verified Supabase identity claims.
   * @throws {InvalidAccessTokenError} Thrown when verification fails.
   */
  private async verifyWithRemoteSupabaseJwks(
    token: string,
  ): Promise<ExternalIdentityClaims> {
    try {
      // Verifies the JWT locally using public keys from the JWKS endpoint
      const result = await jwtVerify(token, this.jwks, {
        issuer: this.authUrl,
        audience: 'authenticated',
        algorithms: ['RS256'],
      });

      if (!hasSupabaseIdentityClaims(result.payload)) {
        throw new InvalidAccessTokenError();
      }

      return {
        subject: result.payload.sub,
        email: result.payload.email,
      };
    } catch (error) {
      if (
        error instanceof errors.JWTInvalid ||
        error instanceof errors.JWTExpired ||
        error instanceof errors.JWTClaimValidationFailed ||
        error instanceof errors.JWSSignatureVerificationFailed ||
        error instanceof errors.JWSInvalid
      ) {
        throw new InvalidAccessTokenError();
      }

      throw error;
    }
  }
}

/**
 * Returns one normalized Supabase Auth base URL that always ends with `/`.
 *
 * @param authUrl Raw Supabase Auth URL from configuration.
 * @returns Normalized auth URL.
 */
function normalizeAuthUrl(authUrl: string): string {
  return authUrl.endsWith('/') ? authUrl : `${authUrl}/`;
}

/**
 * Returns whether the verified JWT payload contains the Supabase identity claims
 * required by the application layer.
 *
 * @param payload Verified JWT payload.
 * @returns `true` when the payload exposes one valid Supabase subject plus
 * the email claim required for app-user provisioning.
 */
function hasSupabaseIdentityClaims(
  payload: Record<string, unknown>,
): payload is SupabaseAccessTokenPayload {
  return (
    typeof payload.sub === 'string' &&
    payload.sub.length > 0 &&
    typeof payload.email === 'string'
  );
}

/**
 * Returns whether the Auth server user payload contains the identity fields
 * required by the application layer.
 *
 * @param payload Parsed JSON payload returned by `GET /auth/v1/user`.
 * @returns `true` when the payload contains one Supabase user id and email.
 */
function hasSupabaseAuthUserResponse(
  payload: unknown,
): payload is { id: string; email: string } {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'id' in payload &&
    'email' in payload &&
    typeof payload.id === 'string' &&
    payload.id.length > 0 &&
    typeof payload.email === 'string'
  );
}
