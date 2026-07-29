import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvVariables } from '../../../../core/config/env-variables';
import { PostImageUrlSigner } from '../../application/ports/post-image-url-signer.port';

/**
 * Local-only signer that returns a direct fake GCS object URL instead of
 * generating a real Google signed URL.
 */
@Injectable()
export class LocalPostImageUrlSigner implements PostImageUrlSigner {
  /**
   * Receives runtime configuration needed to build fake GCS object URLs.
   *
   * @param configService Shared Nest config service.
   */
  constructor(private readonly configService: ConfigService) {}

  /**
   * Returns a direct fake GCS object URL for one post image in local
   * development.
   *
   * @param params Storage object key and expiration settings.
   * @param params.imageKey Storage object key to expose locally.
   * @param params.expiresInSeconds Requested signed URL lifetime in seconds.
   * @returns Direct fake GCS object URL.
   */
  signReadUrl(params: {
    imageKey: string;
    expiresInSeconds: number;
  }): Promise<string> {
    const host = this.configService.getOrThrow<string>(
      EnvVariables.FakeGcsHost,
    );
    const port = this.configService.getOrThrow<string>(
      EnvVariables.FakeGcsPort,
    );
    const bucket = this.configService.getOrThrow<string>(
      EnvVariables.GcsBucketName,
    );

    const encodedKey = params.imageKey
      .split('/')
      .map(encodeURIComponent)
      .join('/');

    // expiresInSeconds is ignored locally because fake-gcs does not validate
    // signed-url query params. Local development uses HTTP so browser-based
    // clients can follow redirected storage URLs without trusting a fake TLS
    // certificate on each machine.
    return Promise.resolve(`http://${host}:${port}/${bucket}/${encodedKey}`);
  }
}
