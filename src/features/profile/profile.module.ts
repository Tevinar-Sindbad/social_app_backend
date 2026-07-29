import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../../core/database/database.module';
import { PROFILE_NAME_CREATOR } from './application/ports/profile-name-creator.port';
import { PROFILE_READER } from './application/ports/profile-reader.port';
import { CreateProfileNameUseCase } from './application/use-cases/create-profile-name.use-case';
import { GetProfileUseCase } from './application/use-cases/get-profile.use-case';
import { PostgresProfileNameCreator } from './infrastructure/persistence/postgres-profile-name-creator';
import { PostgresProfileReader } from './infrastructure/persistence/postgres-profile-reader';
import { ProfileController } from './presentation/profile.controller';

/**
 * Feature module that wires the profile slice into Nest's DI graph.
 */
@Module({
  imports: [AuthModule, DatabaseModule],
  controllers: [ProfileController],
  providers: [
    CreateProfileNameUseCase,
    GetProfileUseCase,
    {
      provide: PROFILE_NAME_CREATOR,
      useClass: PostgresProfileNameCreator,
    },
    {
      provide: PROFILE_READER,
      useClass: PostgresProfileReader,
    },
  ],
})
export class ProfileModule {}
