import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { StoriesModule } from './stories/stories.module';
import { NarratorsModule } from './narrators/narrators.module';
import { TagsModule } from './tags/tags.module';
import { AudioModule } from './audio/audio.module';
import { SearchModule } from './search/search.module';
import { UsersModule } from './users/users.module';
import { AlignmentModule } from './alignment/alignment.module';
import * as entities from './entities';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: parseInt(configService.get('DB_PORT', '5432'), 10),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_DATABASE', 'heritagemgmt'),
        entities: Object.values(entities),
        synchronize: false,
        logging: process.env.NODE_ENV === 'development',
      }),
    }),
    AuthModule,
    UsersModule,
    StoriesModule,
    NarratorsModule,
    TagsModule,
    AudioModule,
    SearchModule,
    AlignmentModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
