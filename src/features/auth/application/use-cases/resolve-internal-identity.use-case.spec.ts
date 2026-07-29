import type {
  ExternalAccessTokenVerifier,
  ExternalIdentityClaims,
} from '../ports/identity/external-access-token-verifier.port';
import { AuthIdentityEmailConflictError } from '../errors/auth-identity-email-conflict.error';
import { InvalidAccessTokenError } from '../errors/invalid-access-token.error';
import { ResolveInternalIdentityUseCase } from './resolve-internal-identity.use-case';
import type { AuthIdentitySyncer } from '../ports/identity/auth-identity-syncer.port';

describe('ResolveInternalIdentityUseCase', () => {
  const accessToken = 'access-token';
  const externalIdentity: ExternalIdentityClaims = {
    subject: '123e4567-e89b-12d3-a456-426614174000',
    email: 'john@example.com',
  };

  const createUseCase = () => {
    const authIdentitySyncer = {
      sync: jest.fn(),
    } satisfies jest.Mocked<AuthIdentitySyncer>;
    const externalAccessTokenVerifier = {
      verify: jest.fn(),
    } satisfies jest.Mocked<ExternalAccessTokenVerifier>;
    const useCase = new ResolveInternalIdentityUseCase(
      externalAccessTokenVerifier,
      authIdentitySyncer,
    );

    return {
      authIdentitySyncer,
      externalAccessTokenVerifier,
      useCase,
    };
  };

  it('given a valid Supabase access token then it resolves the internal identity through auth synchronization', async () => {
    const { authIdentitySyncer, externalAccessTokenVerifier, useCase } =
      createUseCase();

    externalAccessTokenVerifier.verify.mockResolvedValue(externalIdentity);
    authIdentitySyncer.sync.mockResolvedValue({
      userId: 'linked-user-id',
      email: externalIdentity.email,
    });

    await expect(useCase.execute(accessToken)).resolves.toEqual({
      userId: 'linked-user-id',
    });

    expect(authIdentitySyncer.sync).toHaveBeenCalledWith({
      subject: externalIdentity.subject,
      email: externalIdentity.email,
    });
  });

  it('given an invalid token when the Supabase verifier rejects it then it throws a stable access-token error', async () => {
    const { externalAccessTokenVerifier, useCase } = createUseCase();

    externalAccessTokenVerifier.verify.mockRejectedValue(
      new InvalidAccessTokenError(),
    );

    await expect(useCase.execute('invalid-access-token')).rejects.toThrow(
      InvalidAccessTokenError,
    );
  });

  it('given a mixed-case email claim then it normalizes the email before persistence is called', async () => {
    const { authIdentitySyncer, externalAccessTokenVerifier, useCase } =
      createUseCase();

    externalAccessTokenVerifier.verify.mockResolvedValue({
      ...externalIdentity,
      email: '  JOHN@Example.COM ',
    });
    authIdentitySyncer.sync.mockResolvedValue({
      userId: 'user-id',
      email: 'john@example.com',
    });

    await expect(useCase.execute(accessToken)).resolves.toEqual({
      userId: 'user-id',
    });

    expect(authIdentitySyncer.sync).toHaveBeenCalledWith({
      subject: externalIdentity.subject,
      email: 'john@example.com',
    });
  });

  it('given a conflicting app user email then it preserves the sync conflict error', async () => {
    const { authIdentitySyncer, externalAccessTokenVerifier, useCase } =
      createUseCase();

    externalAccessTokenVerifier.verify.mockResolvedValue(externalIdentity);
    authIdentitySyncer.sync.mockRejectedValue(
      new AuthIdentityEmailConflictError(),
    );

    await expect(useCase.execute(accessToken)).rejects.toThrow(
      AuthIdentityEmailConflictError,
    );
  });
});
