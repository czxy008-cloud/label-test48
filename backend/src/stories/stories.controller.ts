import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  Req,
} from '@nestjs/common';
import { StoriesService } from './stories.service';
import { TagsService } from '../tags/tags.service';
import {
  CreateStoryDto,
  UpdateStoryDto,
  QueryStoryDto,
  BatchCreateTranscriptsDto,
  AssignTagsDto,
} from './dto/story.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('stories')
export class StoriesController {
  constructor(
    private readonly storiesService: StoriesService,
    private readonly tagsService: TagsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  create(@Body() createStoryDto: CreateStoryDto, @Request() req) {
    return this.storiesService.create(createStoryDto, req.user.id);
  }

  @Get()
  findAll(@Query() query: QueryStoryDto) {
    return this.storiesService.findAll(query, true);
  }

  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  findAllAdmin(@Query() query: QueryStoryDto) {
    return this.storiesService.findAll(query, false);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.storiesService.findOne(id, true);
  }

  @Get(':id/admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  findOneAdmin(@Param('id') id: string) {
    return this.storiesService.findOne(id, false);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  update(@Param('id') id: string, @Body() updateStoryDto: UpdateStoryDto, @Request() req) {
    return this.storiesService.update(id, updateStoryDto, req.user.id, req.user.role);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string, @Request() req) {
    return this.storiesService.remove(id, req.user.id, req.user.role);
  }

  @Get(':id/transcripts')
  getTranscripts(@Param('id') id: string) {
    return this.storiesService.getTranscripts(id);
  }

  @Post(':id/transcripts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  addTranscripts(
    @Param('id') id: string,
    @Body() dto: BatchCreateTranscriptsDto,
    @Request() req,
  ) {
    return this.storiesService.addTranscripts(id, dto, req.user.id);
  }

  @Get(':id/transcripts/search')
  searchInTranscript(@Param('id') id: string, @Query('keyword') keyword: string) {
    return this.storiesService.searchInTranscript(id, keyword);
  }

  @Get(':id/tags')
  getStoryTags(@Param('id') id: string) {
    return this.tagsService.getStoryTags(id);
  }

  @Post(':id/tags')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  assignTags(@Param('id') id: string, @Body() dto: AssignTagsDto, @Request() req) {
    return this.tagsService.assignTagsToStory(id, dto.tagIds, req.user.id);
  }
}
