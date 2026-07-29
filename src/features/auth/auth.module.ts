import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../core/database/database.module';
import { AUTH_IDENTITY_SYNCER } from './application/ports/identity/auth-identity-syncer.port';
import { EXTERNAL_ACCESS_TOKEN_VERIFIER } from './application/ports/identity/external-access-token-verifier.port';
import { ResolveInternalIdentityUseCase } from './application/use-cases/resolve-internal-identity.use-case';
import { PostgresAuthIdentitySyncer } from './infrastructure/persistence/postgres-auth-identity-syncer';
import { SupabaseAccessTokenVerifier } from './infrastructure/security/supabase-access-token-verifier';
/**
 * Feature module that wires the authentication slice into Nest's DI graph.
 */
@Module({
  imports: [DatabaseModule],
  providers: [
    ResolveInternalIdentityUseCase,
    {
      provide: AUTH_IDENTITY_SYNCER,
      useClass: PostgresAuthIdentitySyncer,
    },
    {
      provide: EXTERNAL_ACCESS_TOKEN_VERIFIER,
      useClass: SupabaseAccessTokenVerifier,
    },
  ],
  exports: [ResolveInternalIdentityUseCase],
})
export class AuthModule {}
