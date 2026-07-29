import { Module } from '@nestjs/common';
import { AuthModule } from '../../features/auth/auth.module';
import { DatabaseModule } from '../../core/database/database.module';
import { StorageModule } from '../../core/storage/storage.module';
import { POST_CREATOR } from './application/ports/post-creator.port';
import { POST_IMAGE_STORAGE } from './application/ports/post-image-storage.port';
import { CreatePostUseCase } from './application/use-cases/create-post.use-case';
import { PostgresPostCreator } from './infrastructure/persistence/postgres-post-creator';
import { GcsPostImageStorage } from './infrastructure/storage/gcs-post-image-storage';
import { POST_READER } from './application/ports/post-reader.port';
import { PostgresPostReader } from './infrastructure/persistence/postgres-post-reader';
import { PostController } from './presentation/post.controller';
import { GetPostListSliceUseCase } from './application/use-cases/get-post-list-slice.use-case';
import { GetPostImageUseCase } from './application/use-cases/get-post-image.use-case';
import { GcsPostImageUrlSigner } from './infrastructure/storage/gcs-post-image-url-signer';
import { POST_IMAGE_URL_SIGNER } from './application/ports/post-image-url-signer.port';
import { ConfigService } from '@nestjs/config';
import { EnvVariables } from '../../core/config/env-variables';
import { LocalPostImageUrlSigner } from './infrastructure/storage/local-post-image-url-signer';
import { AppEnv } from '../../core/config/app-env-enum';
import { GetPostByIdUseCase } from './application/use-cases/get-post-by-id.use-case';

/**
 * Feature module that wires post creation into Nest's DI graph.
 */
@Module({
  imports: [AuthModule, DatabaseModule, StorageModule],
  controllers: [PostController],
  providers: [
    CreatePostUseCase,
    GetPostListSliceUseCase,
    GetPostImageUseCase,
    GcsPostImageUrlSigner, // Must be provided directly to be conditionally injected by the factory.
    LocalPostImageUrlSigner, // Must be provided directly to be conditionally injected by the factory.
    GetPostByIdUseCase,
    {
      provide: POST_CREATOR,
      useClass: PostgresPostCreator,
    },
    {
      provide: POST_IMAGE_STORAGE,
      useClass: GcsPostImageStorage,
    },
    {
      provide: POST_READER,
      useClass: PostgresPostReader,
    },
    {
      provide: POST_IMAGE_URL_SIGNER,
      inject: [ConfigService, GcsPostImageUrlSigner, LocalPostImageUrlSigner],
      useFactory: (
        configService: ConfigService,
        gcsSigner: GcsPostImageUrlSigner,
        localSigner: LocalPostImageUrlSigner,
      ) => {
        const environment = configService.getOrThrow<string>(
          EnvVariables.AppEnv,
        );

        return environment === AppEnv.Local.toString()
          ? localSigner
          : gcsSigner;
      },
    },
  ],
})
export class PostModule {}
