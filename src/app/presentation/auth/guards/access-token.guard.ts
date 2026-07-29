import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../types/authenticated-request';
import { ResolveInternalIdentityUseCase } from '../../../../features/auth/application/use-cases/resolve-internal-identity.use-case';

/**
 * HTTP auth guard that resolves bearer access tokens into authenticated
 * internal identities. Does not need to be declared in providers because it's
 * only used as a class reference in `@UseGuards()`.
 */
@Injectable()
export class AccessTokenGuard implements CanActivate {
  /**
   * Receives the application service used to resolve authenticated internal
   * identities from submitted access tokens.
   *
   * @param resolveInternalIdentity Resolves bearer access tokens into authenticated internal identities.
   */
  constructor(
    private readonly resolveInternalIdentity: ResolveInternalIdentityUseCase,
  ) {}

  /**
   * Validates the current request's bearer token before allowing the route
   * handler to execute.
   *
   * @param context Nest execution context for the current HTTP request.
   * @returns `true` when the request is authenticated successfully.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // This generic is only a TypeScript hint. The client does not send an
    // `auth` object; the guard adds it later in this request pipeline.
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    // Read the raw Authorization header from the underlying Express request.
    const authorization = request.headers.authorization;
    // Extract the bearer token value from `Authorization: Bearer <token>`.
    const accessToken = extractBearerToken(authorization);
    // Resolve the submitted token into authenticated internal identity claims.
    const claims = await this.resolveInternalIdentity.execute(accessToken);

    // Enrich the server-side request object so downstream decorators and
    // handlers can read the authenticated user without reparsing the header.
    request.auth = {
      userId: claims.userId,
    };

    return true;
  }
}

/**
 * Extracts the raw bearer token value from the Authorization header.
 *
 * @param authorization Authorization header submitted by the caller.
 * @returns Raw access token.
 * @throws {BadRequestException} Thrown when the header is missing or malformed.
 */
function extractBearerToken(authorization: string | undefined): string {
  if (!authorization?.startsWith('Bearer ')) {
    throw new BadRequestException('Missing bearer token');
  }

  return authorization.slice('Bearer '.length);
}
