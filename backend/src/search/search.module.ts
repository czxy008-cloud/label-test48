import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { Story } from '../entities/story.entity';
import { StoryTranscript } from '../entities/story-transcript.entity';
import { Narrator } from '../entities/narrator.entity';
import { Tag } from '../entities/tag.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Story, StoryTranscript, Narrator, Tag])],
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
