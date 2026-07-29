import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from '../../../../core/contracts/use-case';
import { Email } from '../../domain/value-objects/email';
import {
  AUTH_IDENTITY_SYNCER,
  type AuthIdentitySyncer,
} from '../ports/identity/auth-identity-syncer.port';
import {
  EXTERNAL_ACCESS_TOKEN_VERIFIER,
  type ExternalAccessTokenVerifier,
} from '../ports/identity/external-access-token-verifier.port';

/**
 * Application use case responsible for resolving the internal identity
 * represented by a submitted access token.
 *
 * Responsibilities:
 * - resolve the Supabase identity represented by the submitted Supabase access token
 * - synchronize that identity into the app auth model
 * - expose the authenticated app user id to protected routes
 */
@Injectable()
export class ResolveInternalIdentityUseCase implements UseCase<
  string,
  { userId: string }
> {
  /**
   * Receives the identity-resolution capability required by the use case.
   *
   * @param externalAccessTokenVerifier Verifies Supabase access tokens and extracts their identity claims.
   * @param authIdentitySyncer Synchronizes Supabase identities into the app auth model.
   */
  constructor(
    @Inject(EXTERNAL_ACCESS_TOKEN_VERIFIER)
    private readonly externalAccessTokenVerifier: ExternalAccessTokenVerifier,
    @Inject(AUTH_IDENTITY_SYNCER)
    private readonly authIdentitySyncer: AuthIdentitySyncer,
  ) {}

  /**
   * Resolves the internal identity represented by one access token.
   *
   * @param accessToken Raw access token submitted by the caller.
   * @returns Authenticated internal identity extracted from the token.
   */
  async execute(accessToken: string): Promise<{ userId: string }> {
    const externalIdentity =
      await this.externalAccessTokenVerifier.verify(accessToken);

    const email = Email.from(externalIdentity.email);
    const syncedUser = await this.authIdentitySyncer.sync({
      subject: externalIdentity.subject,
      email: email.value,
    });

    return {
      userId: syncedUser.userId,
    };
  }
}
